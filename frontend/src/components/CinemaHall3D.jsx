import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import { EffectComposer, Bloom, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import CameraControlsImpl from "camera-controls";
import * as THREE from "three";
import { groupSeatsByRow, isFree } from "../seats";
import { formatPrice } from "../format";
import { t } from "../i18n";
import SeatLegend from "./SeatLegend";

const SEAT_W = 0.6;
const SEAT_GAP = 0.08;
const ROW_DEPTH = 1.1;
const ROW_RISE = 0.34;
const AISLE_W = 1.2;

RectAreaLightUniformsLib.init();

const ROOM_H = 10.5;
const SCREEN_H = 6;
const SCREEN_BOTTOM = 1.4;
const HOUSE = { overview: 0.7, walk: 0.6, seat: 0.22 };
const LED = new THREE.Color(2.4, 1.3, 0.35);
const SCONCE = new THREE.Color(2.2, 1.4, 0.7);
const RING = new THREE.Color(2.4, 1.7, 0.5);
const BULB = new THREE.Color(6, 6, 7);

const COLORS = {
  available: "#a3263a",
  hover: "#ff9a6a",
  selected: "#f5c451",
  taken: "#2a2a31",
  frame: "#1b1a1f",
  bg: "#030305",
};

const SEAT_GEO = {
  cushion: new RoundedBoxGeometry(0.5, 0.13, 0.48, 3, 0.05),
  back: new RoundedBoxGeometry(0.5, 0.7, 0.13, 3, 0.05),
  arm: new RoundedBoxGeometry(0.07, 0.06, 0.5, 2, 0.025),
  post: new THREE.BoxGeometry(0.05, 0.32, 0.08),
  plinth: new THREE.BoxGeometry(0.44, 0.34, 0.3),
  ring: new THREE.RingGeometry(0.4, 0.55, 40),
};
const FRAME_MAT = new THREE.MeshStandardMaterial({ color: COLORS.frame, roughness: 0.45, metalness: 0.35 });
const noRaycast = () => null;

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCarpet() {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#151026";
    ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 18;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    const palette = ["#3b2a78", "#7a2350", "#c9963a", "#23476b"];
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = palette[i % palette.length];
      ctx.globalAlpha = 0.55;
      const x = Math.random() * w;
      const y = Math.random() * h;
      const s = 4 + Math.random() * 10;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI);
      if (i % 3 === 0) {
        ctx.fillRect(-s / 2, -s / 6, s, s / 3);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s / 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function makePanelTexture() {
  const tex = canvasTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a8590";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 1, h);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  return tex;
}

function makeGlowTexture() {
  return canvasTexture(64, 128, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = 1 - y / h;
        const spread = 0.15 + 0.85 * (y / h);
        const dx = Math.abs(x / w - 0.5) * 2;
        const a = Math.max(0, 1 - dx / spread) * v * v;
        const i = (y * w + x) * 4;
        img.data[i] = 255;
        img.data[i + 1] = 255;
        img.data[i + 2] = 255;
        img.data[i + 3] = a * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  });
}

function SeatChair({ color, selected }) {
  return (
    <group>
      <mesh geometry={SEAT_GEO.plinth} material={FRAME_MAT} position={[0, 0.17, 0.02]} />
      <mesh geometry={SEAT_GEO.cushion} position={[0, 0.42, 0]}>
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh geometry={SEAT_GEO.back} position={[0, 0.83, 0.26]} rotation={[0.12, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.29, 0, 0.02]}>
          <mesh geometry={SEAT_GEO.post} material={FRAME_MAT} position={[0, 0.4, 0.12]} />
          <mesh geometry={SEAT_GEO.arm} material={FRAME_MAT} position={[0, 0.6, 0]} />
        </group>
      ))}
      {selected && (
        <mesh geometry={SEAT_GEO.ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} raycast={noRaycast}>
          <meshBasicMaterial color={RING} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function Seat({ seat, selected, taken, onToggle, onView, onHover, onOut }) {
  const [hov, setHov] = useState(false);
  const color = selected ? COLORS.selected : taken ? COLORS.taken : hov ? COLORS.hover : COLORS.available;

  const over = useCallback((e) => {
    e.stopPropagation();
    if (!taken || selected) {
      setHov(true);
      onHover(seat);
      document.body.style.cursor = "pointer";
    }
  }, [seat, taken, selected, onHover]);

  const out = useCallback((e) => {
    e.stopPropagation();
    setHov(false);
    onOut();
    document.body.style.cursor = "auto";
  }, [onOut]);

  const click = useCallback((e) => {
    e.stopPropagation();
    if (e.delta > 4) return;
    if (!taken || selected) onToggle(seat);
  }, [seat, taken, selected, onToggle]);

  const dbl = useCallback((e) => {
    e.stopPropagation();
    if (!taken || selected) onView(seat.id);
  }, [seat.id, taken, selected, onView]);

  return (
    <group position={seat._pos} onPointerOver={over} onPointerOut={out} onClick={click} onDoubleClick={dbl}>
      <SeatChair color={color} selected={selected} />
    </group>
  );
}

function makeScreenTexture() {
  const tex = canvasTexture(2048, 1024, (ctx) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, "#0b1030");
    grad.addColorStop(0.35, "#2a2a78");
    grad.addColorStop(0.6, "#8a4fa8");
    grad.addColorStop(0.72, "#f08a5a");
    grad.addColorStop(0.78, "#ffc27a");
    grad.addColorStop(1, "#1a0f24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 1024);

    const sun = ctx.createRadialGradient(1024, 780, 10, 1024, 780, 260);
    sun.addColorStop(0, "rgba(255,240,200,0.95)");
    sun.addColorStop(0.3, "rgba(255,180,110,0.5)");
    sun.addColorStop(1, "rgba(255,120,80,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 400, 2048, 624);

    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7 + 0.3})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 2048, Math.random() * 600, Math.random() * 2 + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(220,230,255,0.8)";
    ctx.beginPath();
    ctx.arc(1500, 350, 30, 0, Math.PI * 2);
    ctx.fill();

    const ridge = (base, amp, freq, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 1024);
      for (let x = 0; x <= 2048; x += 16) {
        ctx.lineTo(x, base - Math.abs(Math.sin(x * freq) * amp + Math.sin(x * freq * 2.7) * amp * 0.4));
      }
      ctx.lineTo(2048, 1024);
      ctx.fill();
    };
    ridge(830, 140, 0.004, "#3a2050");
    ridge(900, 90, 0.007, "#1c1028");
    ridge(960, 50, 0.012, "#0a0612");
  });
  // BackSide on cylinder mirrors U
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  return tex;
}

function ScreenPanel({ width }) {
  const screenTex = useMemo(makeScreenTexture, []);
  const radius = 45;
  const arc = width / radius;
  const cy = SCREEN_BOTTOM + SCREEN_H / 2;

  return (
    <group>
      <mesh position={[0, cy, -0.25]}>
        <planeGeometry args={[width + 0.6, SCREEN_H + 0.6]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh position={[0, cy, radius]}>
        <cylinderGeometry args={[radius, radius, SCREEN_H, 64, 1, true, Math.PI - arc / 2, arc]} />
        <meshBasicMaterial map={screenTex} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <rectAreaLight
        position={[0, cy, 0.6]}
        rotation={[0, Math.PI, 0]}
        width={width}
        height={SCREEN_H}
        intensity={2.5}
        color="#a58ad8"
      />
    </group>
  );
}

function ProjectorBeam({ depth, screenWidth }) {
  const { geo, position, quaternion } = useMemo(() => {
    const from = new THREE.Vector3(0, ROOM_H - 1.8, depth + 5.85);
    const to = new THREE.Vector3(0, SCREEN_BOTTOM + SCREEN_H / 2, 0);
    const dir = from.clone().sub(to);
    const len = dir.length();
    const g = new THREE.ConeGeometry(screenWidth * 0.42, len, 32, 1, true);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { geo: g, position: from.clone().add(to).multiplyScalar(0.5), quaternion: q };
  }, [depth, screenWidth]);

  return (
    <group>
      <mesh geometry={geo} position={position} quaternion={quaternion} raycast={noRaycast}>
        <meshBasicMaterial color="#b9a6ff" transparent opacity={0.012} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, ROOM_H - 1.8, depth + 5.88]}>
        <boxGeometry args={[1.2, 0.8, 0.1]} />
        <meshBasicMaterial color="#020203" />
      </mesh>
      <mesh position={[0, ROOM_H - 1.8, depth + 5.8]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial color={BULB} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Room({ width, depth, sconceMat }) {
  const hw = width / 2 + 2;
  const zStart = -0.4;
  const zEnd = depth + 6;
  const len = zEnd - zStart;
  const panelTex = useMemo(makePanelTexture, []);

  const panels = useMemo(() => {
    const list = [];
    for (let z = 1.2, i = 0; z < zEnd - 0.8; z += 1.6, i++) list.push({ z, i });
    return list;
  }, [zEnd]);

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * hw, ROOM_H / 2, zStart + len / 2]}>
            <boxGeometry args={[0.1, ROOM_H, len]} />
            <meshStandardMaterial color="#16131d" roughness={1} />
          </mesh>
          {panels.map(({ z, i }) => (
            <group key={z}>
              <mesh position={[side * (hw - 0.1), 4.0, z]}>
                <boxGeometry args={[0.1, 5.6, 1.4]} />
                <meshStandardMaterial color={i % 2 ? "#33182a" : "#2a1e3a"} map={panelTex} roughness={1} />
              </mesh>
              <mesh position={[side * (hw - 0.12), 4.0, z + 0.8]}>
                <boxGeometry args={[0.18, 5.8, 0.12]} />
                <meshStandardMaterial color="#6b4a2e" roughness={0.5} />
              </mesh>
              {i % 4 === 1 && (
                <mesh position={[side * (hw - 0.25), 7.6, z]}>
                  <boxGeometry args={[0.3, 0.7, 0.5]} />
                  <meshStandardMaterial color="#0c0c10" roughness={0.6} />
                </mesh>
              )}
              {i % 2 === 0 && (
                <group position={[side * (hw - 0.2), 7.05, z]}>
                  <mesh>
                    <boxGeometry args={[0.08, 0.12, 0.34]} />
                    <meshBasicMaterial color={SCONCE} toneMapped={false} />
                  </mesh>
                  <mesh
                    position={[-side * 0.02, -1.2, 0]}
                    rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                    material={sconceMat}
                    raycast={noRaycast}
                  >
                    <planeGeometry args={[1.6, 2.4]} />
                  </mesh>
                </group>
              )}
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, ROOM_H / 2, zStart]}>
        <boxGeometry args={[hw * 2, ROOM_H, 0.1]} />
        <meshStandardMaterial color="#050407" roughness={1} />
      </mesh>
      <mesh position={[0, ROOM_H / 2, zEnd]}>
        <boxGeometry args={[hw * 2, ROOM_H, 0.1]} />
        <meshStandardMaterial color="#0c0a12" roughness={1} />
      </mesh>
      <mesh position={[0, ROOM_H, zStart + len / 2]}>
        <boxGeometry args={[hw * 2, 0.1, len]} />
        <meshStandardMaterial color="#0a0910" roughness={1} />
      </mesh>
    </group>
  );
}

function StarCeiling({ width, depth }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const positions = [];
    const hw = width / 2 + 1.5;
    for (let i = 0; i < 420; i++) {
      positions.push((Math.random() - 0.5) * hw * 2, ROOM_H - 0.08 - Math.random() * 0.1, Math.random() * (depth + 6));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return g;
  }, [width, depth]);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.material.opacity = 0.55 + Math.sin(clock.elapsedTime * 1.3) * 0.15;
  });

  return (
    <points ref={ref} geometry={geo} raycast={noRaycast}>
      <pointsMaterial color={new THREE.Color(1.6, 1.6, 2)} size={0.05} transparent opacity={0.6} sizeAttenuation toneMapped={false} />
    </points>
  );
}

function wavyPlane(w, h, waves, amp) {
  const g = new THREE.PlaneGeometry(w, h, Math.max(8, Math.round(waves * 8)), 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sin((x / w) * waves * Math.PI * 2) * amp);
  }
  g.computeVertexNormals();
  return g;
}

function Curtains({ screenWidth }) {
  const top = SCREEN_BOTTOM + SCREEN_H + 1.3;
  const side = useMemo(() => wavyPlane(1.8, top, 5, 0.1), [top]);
  const valance = useMemo(() => wavyPlane(screenWidth + 3.6, 1.3, (screenWidth + 3.6) / 0.5, 0.06), [screenWidth]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: "#5a0b14",
    roughness: 0.85,
    sheen: 1,
    sheenColor: new THREE.Color("#ff5a6e"),
    sheenRoughness: 0.45,
    side: THREE.DoubleSide,
  }), []);

  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={side} material={mat} position={[s * (screenWidth / 2 + 0.9), top / 2, 0.15]} />
      ))}
      <mesh geometry={valance} material={mat} position={[0, top - 0.65, 0.3]} />
    </group>
  );
}

function Stage({ screenWidth }) {
  const w = screenWidth + 2;
  return (
    <group>
      <mesh position={[0, 0.3, 0.2]}>
        <boxGeometry args={[w, 0.6, 1.2]} />
        <meshStandardMaterial color="#231a17" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.58, 0.81]} raycast={noRaycast}>
        <boxGeometry args={[w, 0.03, 0.03]} />
        <meshBasicMaterial color={LED} toneMapped={false} />
      </mesh>
    </group>
  );
}

function ExitSigns({ width, depth }) {
  const hw = width / 2 + 1.85;
  const tex = useMemo(() => canvasTexture(256, 96, (ctx) => {
    ctx.fillStyle = "#0a3318";
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#5dff7a";
    ctx.font = "bold 56px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", 128, 50);
  }), []);

  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * hw, 3.2, depth + 3.5]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[0.9, 0.34]} />
          <meshBasicMaterial map={tex} color={new THREE.Color(1.8, 1.8, 1.8)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function SteppedFloor({ rows: rowData, maxWidth, depth }) {
  const stepW = maxWidth + 4;
  const hw = stepW / 2;
  const lastRi = rowData.length - 1;
  const lastZ = (lastRi + 1) * ROW_DEPTH + 1.5;
  const backStart = lastZ + ROW_DEPTH * 0.475;
  const backEnd = depth + 6;
  const frontStart = -0.4;
  const frontEnd = 1.5 + ROW_DEPTH * 0.525;

  const carpets = useMemo(() => {
    const base = makeCarpet();
    const make = (w, d) => {
      const t = base.clone();
      t.needsUpdate = true;
      t.repeat.set(w / 2, d / 2);
      return t;
    };
    return {
      step: make(stepW, ROW_DEPTH),
      back: make(stepW, backEnd - backStart),
      front: make(stepW, frontEnd - frontStart),
    };
  }, [stepW, backStart, backEnd, frontEnd]);

  const ledXs = (len) => {
    const xs = [[-(hw - 1.0), 1.6], [hw - 1.0, 1.6]];
    if (len > 6) xs.push([0, 1.1]);
    return xs;
  };

  return (
    <group>
      <mesh position={[0, -0.02, (frontStart + frontEnd) / 2]}>
        <boxGeometry args={[stepW, 0.04, frontEnd - frontStart]} />
        <meshStandardMaterial map={carpets.front} roughness={0.95} />
      </mesh>
      <mesh position={[0, lastRi * ROW_RISE - 0.02, (backStart + backEnd) / 2]}>
        <boxGeometry args={[stepW, 0.04, backEnd - backStart]} />
        <meshStandardMaterial map={carpets.back} roughness={0.95} />
      </mesh>
      {rowData.map((row, ri) => {
        const z = (ri + 1) * ROW_DEPTH + 1.5;
        const y = ri * ROW_RISE;
        const edge = z - ROW_DEPTH / 2;
        return (
          <group key={ri}>
            <mesh position={[0, y - 0.02, z]}>
              <boxGeometry args={[stepW, 0.04, ROW_DEPTH]} />
              <meshStandardMaterial map={carpets.step} roughness={0.95} />
            </mesh>
            {ri > 0 && (
              <mesh position={[0, y - ROW_RISE / 2, edge]}>
                <boxGeometry args={[stepW, ROW_RISE, 0.04]} />
                <meshStandardMaterial color="#0e0b16" roughness={0.9} />
              </mesh>
            )}
            {ledXs(row.seats.length).map(([x, w]) => (
              <mesh key={x} position={[x, y + 0.005, edge + 0.03]} raycast={noRaycast}>
                <boxGeometry args={[w, 0.035, 0.03]} />
                <meshBasicMaterial color={LED} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function HouseLights({ target, sconceMat, roomWidth, roomDepth }) {
  const hemi = useRef();
  const p1 = useRef();
  const p2 = useRef();
  const p3 = useRef();
  const house = useRef(target);
  const hw = roomWidth / 2 + 2;

  useFrame((_, dt) => {
    house.current = THREE.MathUtils.damp(house.current, target, 2.2, Math.min(dt, 0.1));
    const h = house.current;
    if (hemi.current) hemi.current.intensity = 0.22 + 0.85 * h;
    if (p1.current) p1.current.intensity = 4 + 55 * h;
    if (p2.current) p2.current.intensity = 4 + 55 * h;
    if (p3.current) p3.current.intensity = 2 + 30 * h;
    sconceMat.opacity = 0.18 + 0.55 * h;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#ffd9b0", "#1a1030", 0.8]} />
      <ambientLight intensity={0.25} color="#8f7cc8" />
      <pointLight ref={p1} position={[-(hw - 2), 6.5, roomDepth * 0.45]} color="#ffb070" distance={22} decay={1.6} />
      <pointLight ref={p2} position={[hw - 2, 6.5, roomDepth * 0.45]} color="#ffb070" distance={22} decay={1.6} />
      <pointLight ref={p3} position={[0, 8.5, roomDepth * 0.9]} color="#ffd0a0" distance={22} decay={1.6} />
    </>
  );
}

function Tooltip({ seat }) {
  if (!seat) return null;
  const [x, y, z] = seat._pos;

  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 80;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.beginPath();
    ctx.roundRect(4, 4, 504, 72, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(4, 4, 504, 72, 14);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${seat.label}  ·  ${formatPrice(seat.price)}`, 256, 40);
    return new THREE.CanvasTexture(c);
  }, [seat.label, seat.price]);

  return (
    <sprite position={[x, y + 1.5, z]} scale={[2.8, 0.44, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

const SCREEN_CENTER = new THREE.Vector3(0, SCREEN_BOTTOM + SCREEN_H / 2, 0);
const EYE_HEIGHT = 1.2;
const { ACTION } = CameraControlsImpl;

function CameraRig({ viewSeat, resetKey, roomWidth, roomDepth, intro }) {
  const cc = useRef();
  const camera = useThree((s) => s.camera);
  const token = useRef(0);

  const overview = useMemo(() => ({
    pos: new THREE.Vector3(0, 9.5, roomDepth + 4.5),
    target: new THREE.Vector3(0, 1, roomDepth * 0.35),
  }), [roomDepth]);
  const overviewDist = overview.pos.distanceTo(overview.target);

  const applyOverviewLimits = useCallback((c) => {
    c.minDistance = 3;
    c.maxDistance = overviewDist * 1.25;
    c.minPolarAngle = 0.18 * Math.PI;
    c.maxPolarAngle = 0.47 * Math.PI;
    c.minAzimuthAngle = -0.35 * Math.PI;
    c.maxAzimuthAngle = 0.35 * Math.PI;
    c.mouseButtons.wheel = ACTION.DOLLY;
    c.touches.two = ACTION.TOUCH_DOLLY;
  }, [overviewDist]);

  const freeLimits = (c) => {
    c.minDistance = 0.1;
    c.maxDistance = Infinity;
    c.minPolarAngle = 0.1 * Math.PI;
    c.maxPolarAngle = 0.7 * Math.PI;
    c.minAzimuthAngle = -Math.PI;
    c.maxAzimuthAngle = Math.PI;
  };

  useEffect(() => {
    const c = cc.current;
    if (!c) return;
    const hw = roomWidth / 2 + 2;
    c.setBoundary(new THREE.Box3(
      new THREE.Vector3(-(hw - 0.4), 0.5, 0.3),
      new THREE.Vector3(hw - 0.4, ROOM_H - 0.4, roomDepth + 5.5),
    ));
    c.boundaryEnclosesCamera = true;
    c.boundaryFriction = 0.2;
    c.smoothTime = 0.6;
    c.draggingSmoothTime = 0.12;
    c.dollySpeed = 0.6;
    c.mouseButtons.right = ACTION.NONE;
    c.mouseButtons.middle = ACTION.NONE;
    c.touches.three = ACTION.NONE;
    freeLimits(c);
    if (intro) {
      c.setLookAt(0, 4, roomDepth + 5, 0, 3, 0, false);
    } else {
      const p = camera.position;
      const d = new THREE.Vector3();
      camera.getWorldDirection(d);
      c.setLookAt(p.x, p.y, p.z, p.x + d.x * 2, p.y + d.y * 2, p.z + d.z * 2, false);
    }
  }, [roomWidth, roomDepth]);

  useEffect(() => {
    const c = cc.current;
    if (!c) return;
    const my = ++token.current;
    freeLimits(c);

    if (!viewSeat) {
      c.setLookAt(...overview.pos.toArray(), ...overview.target.toArray(), true)
        .then(() => { if (my === token.current) applyOverviewLimits(c); });
      return;
    }

    const [x, y, z] = viewSeat._pos;
    const eye = new THREE.Vector3(x, y + EYE_HEIGHT, z + 0.05);
    const dir = SCREEN_CENTER.clone().sub(eye).normalize();
    const look = eye.clone().addScaledVector(dir, 0.3);
    c.mouseButtons.wheel = ACTION.NONE;
    c.touches.two = ACTION.NONE;

    c.setLookAt(eye.x, eye.y + 1.8, eye.z + 0.9, SCREEN_CENTER.x, SCREEN_CENTER.y, SCREEN_CENTER.z, true)
      .then(() => {
        if (my !== token.current) return null;
        return c.setLookAt(eye.x, eye.y, eye.z, look.x, look.y, look.z, true);
      })
      .then(() => {
        if (my !== token.current) return;
        c.minDistance = 0.3;
        c.maxDistance = 0.3;
        c.minPolarAngle = 0.3 * Math.PI;
        c.maxPolarAngle = 0.62 * Math.PI;
        c.minAzimuthAngle = -0.45 * Math.PI;
        c.maxAzimuthAngle = 0.45 * Math.PI;
      });
  }, [viewSeat, resetKey, overview, applyOverviewLimits]);

  return <CameraControls ref={cc} makeDefault />;
}

const WALK_EYE = 1.6;
const PLAYER_R = 0.17;
const WALK_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"];

function WalkController({ blocks, bounds, rowCount, start, joyRef }) {
  const { camera, gl } = useThree();
  const keys = useRef({});
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const pos = useRef(new THREE.Vector3(start.x, 0, start.z));
  const eyeY = useRef(camera.position.y);

  const floorY = useCallback((z) => {
    const ri = Math.round((z - 1.5) / ROW_DEPTH - 1);
    return Math.min(Math.max(ri, 0), rowCount - 1) * ROW_RISE;
  }, [rowCount]);

  const blocked = useCallback((x, z) => {
    if (Math.abs(x) > bounds.xMax || z < bounds.zMin || z > bounds.zMax) return true;
    for (const b of blocks) {
      if (z + PLAYER_R < b.z0 || z - PLAYER_R > b.z1) continue;
      for (const [x0, x1] of b.segs) {
        if (x + PLAYER_R > x0 && x - PLAYER_R < x1) return true;
      }
    }
    return false;
  }, [blocks, bounds]);

  useEffect(() => {
    const el = gl.domElement;
    let drag = null;
    const down = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (!WALK_KEYS.includes(k)) return;
      keys.current[k] = true;
      if (k.startsWith("arrow")) e.preventDefault();
    };
    const up = (e) => { keys.current[e.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    const pd = (e) => { drag = { x: e.clientX, y: e.clientY }; };
    const pm = (e) => {
      if (!drag) return;
      yaw.current -= (e.clientX - drag.x) * 0.004;
      pitch.current = THREE.MathUtils.clamp(pitch.current - (e.clientY - drag.y) * 0.004, -1.0, 0.9);
      drag = { x: e.clientX, y: e.clientY };
    };
    const pu = () => { drag = null; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const k = keys.current;
    const j = joyRef.current;
    let f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - (j ? j.y : 0);
    let s = (k.d ? 1 : 0) - (k.a ? 1 : 0) + (j ? j.x : 0);
    yaw.current += ((k.arrowleft ? 1 : 0) - (k.arrowright ? 1 : 0)) * 1.8 * dt;
    const len = Math.hypot(f, s);
    if (len > 1) { f /= len; s /= len; }
    const step = (k.shift ? 4 : 2.2) * dt;
    const sin = Math.sin(yaw.current);
    const cos = Math.cos(yaw.current);
    const dx = (-sin * f + cos * s) * step;
    const dz = (-cos * f - sin * s) * step;
    const p = pos.current;
    if (!blocked(p.x + dx, p.z)) p.x += dx;
    if (!blocked(p.x, p.z + dz)) p.z += dz;
    eyeY.current = THREE.MathUtils.lerp(eyeY.current, floorY(p.z) + WALK_EYE, 1 - Math.exp(-dt * 8));
    camera.position.set(p.x, eyeY.current, p.z);
    camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");
  });

  return null;
}

function Scene({ seats, selectedSeats, onToggle, viewSeatId, onViewSeat, resetKey, walking, joyRef }) {
  const everWalked = useRef(false);
  if (walking) everWalked.current = true;
  const [hovered, setHovered] = useState(null);
  const glowTex = useMemo(makeGlowTexture, []);
  const sconceMat = useMemo(() => new THREE.MeshBasicMaterial({
    map: glowTex,
    color: "#ffb070",
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  }), [glowTex]);
  const selIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);
  const rows = useMemo(() => groupSeatsByRow(seats), [seats]);
  const maxLen = Math.max(...rows.map((r) => r.seats.length));
  const maxRowW = maxLen * (SEAT_W + SEAT_GAP);

  const allSeats = useMemo(() => {
    return rows.flatMap((row, ri) => {
      const len = row.seats.length;
      const hasAisle = len > 6;
      const leftCount = hasAisle ? Math.ceil(len / 2) : len;

      return row.seats.map((seat, si) => {
        let xOffset = 0;
        if (hasAisle && si >= leftCount) xOffset = AISLE_W;

        const totalW = hasAisle
          ? leftCount * (SEAT_W + SEAT_GAP) + AISLE_W + (len - leftCount) * (SEAT_W + SEAT_GAP) - SEAT_GAP
          : len * (SEAT_W + SEAT_GAP) - SEAT_GAP;

        return {
          ...seat,
          _pos: [
            -totalW / 2 + si * (SEAT_W + SEAT_GAP) + SEAT_W / 2 + xOffset,
            ri * ROW_RISE,
            (ri + 1) * ROW_DEPTH + 1.5,
          ],
        };
      });
    });
  }, [rows]);

  const roomDepth = rows.length * ROW_DEPTH + 3;
  const roomWidth = maxRowW + 2;

  const toggle = useCallback((seat) => {
    const { _pos, ...plain } = seat;
    onToggle(seats.find((s) => s.id === plain.id) || plain);
  }, [onToggle, seats]);

  const viewSeat = useMemo(
    () => allSeats.find((s) => s.id === viewSeatId) || null,
    [allSeats, viewSeatId],
  );

  const walkData = useMemo(() => {
    const step = SEAT_W + SEAT_GAP;
    const byRow = new Map();
    allSeats.forEach((s) => {
      const list = byRow.get(s._pos[2]) || [];
      list.push(s._pos[0]);
      byRow.set(s._pos[2], list);
    });
    const blocks = [...byRow.entries()].map(([z, xs]) => {
      xs.sort((a, b) => a - b);
      const segs = [];
      let from = xs[0];
      for (let i = 1; i <= xs.length; i++) {
        if (i === xs.length || xs[i] - xs[i - 1] > step + 0.1) {
          segs.push([from - SEAT_W / 2 - 0.05, xs[i - 1] + SEAT_W / 2 + 0.05]);
          from = xs[i];
        }
      }
      return { z0: z - 0.28, z1: z + 0.36, segs };
    });
    const lastZ = rows.length * ROW_DEPTH + 1.5;
    return {
      blocks,
      bounds: { xMax: roomWidth / 2 + 2 - 0.4, zMin: 1.2, zMax: roomDepth + 5.5 },
      start: { x: 0, z: lastZ + 1.4 },
    };
  }, [allSeats, rows.length, roomWidth, roomDepth]);

  const hover = useCallback((s) => setHovered(s), []);
  const unhover = useCallback(() => setHovered(null), []);

  return (
    <>
      <color attach="background" args={[COLORS.bg]} />

      <HouseLights
        target={viewSeat ? HOUSE.seat : walking ? HOUSE.walk : HOUSE.overview}
        sconceMat={sconceMat}
        roomWidth={roomWidth}
        roomDepth={roomDepth}
      />

      <Room width={roomWidth} depth={roomDepth} sconceMat={sconceMat} />
      <StarCeiling width={roomWidth} depth={roomDepth} />
      <Stage screenWidth={maxRowW + 1.5} />
      <Curtains screenWidth={maxRowW + 1.5} />
      <SteppedFloor rows={rows} maxWidth={maxRowW + 2} depth={roomDepth} />
      <ScreenPanel width={maxRowW + 1.5} />
      <ExitSigns width={roomWidth} depth={roomDepth} />
      <ProjectorBeam depth={roomDepth} screenWidth={maxRowW + 1.5} />

      {allSeats.map((seat) => (
        <Seat
          key={seat.id}
          seat={seat}
          selected={selIds.has(seat.id)}
          taken={!isFree(seat) && !selIds.has(seat.id)}
          onToggle={toggle}
          onView={onViewSeat}
          onHover={hover}
          onOut={unhover}
        />
      ))}

      {!viewSeat && !walking && rows.map((row, ri) => {
        const len = row.seats.length;
        const hasAisle = len > 6;
        const leftCount = hasAisle ? Math.ceil(len / 2) : len;
        const totalW = hasAisle
          ? leftCount * (SEAT_W + SEAT_GAP) + AISLE_W + (len - leftCount) * (SEAT_W + SEAT_GAP) - SEAT_GAP
          : len * (SEAT_W + SEAT_GAP) - SEAT_GAP;
        const z = (ri + 1) * ROW_DEPTH + 1.5;
        const y = ri * ROW_RISE;

        const tex = (() => {
          const c = document.createElement("canvas");
          c.width = 64;
          c.height = 64;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#6666aa";
          ctx.font = "bold 36px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(row.rowNumber), 32, 32);
          return new THREE.CanvasTexture(c);
        })();

        return (
          <sprite key={row.rowNumber} position={[-(totalW / 2 + 0.9), y + 0.5, z]} scale={[0.4, 0.4, 1]}>
            <spriteMaterial map={tex} transparent depthTest={false} />
          </sprite>
        );
      })}

      {!viewSeat && <Tooltip seat={hovered} />}
      {walking ? (
        <WalkController
          blocks={walkData.blocks}
          bounds={walkData.bounds}
          rowCount={rows.length}
          start={walkData.start}
          joyRef={joyRef}
        />
      ) : (
        <CameraRig
          viewSeat={viewSeat}
          resetKey={resetKey}
          roomWidth={roomWidth}
          roomDepth={roomDepth}
          intro={!everWalked.current}
        />
      )}

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.85} luminanceSmoothing={0.25} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.28} darkness={0.65} />
      </EffectComposer>
    </>
  );
}

const MAP_DOT = 7;
const MAP_GAP = 2;
const MAP_AISLE = 10;
const MAP_ROW = 10;

function MiniMap({ seats, selectedIds, viewSeatId, onPick }) {
  const rows = useMemo(() => groupSeatsByRow(seats), [seats]);
  const layout = useMemo(() => {
    const step = MAP_DOT + MAP_GAP;
    const widths = rows.map((row) => {
      const len = row.seats.length;
      return len * step - MAP_GAP + (len > 6 ? MAP_AISLE : 0);
    });
    const maxW = Math.max(...widths);
    const dots = rows.flatMap((row, ri) => {
      const len = row.seats.length;
      const left = len > 6 ? Math.ceil(len / 2) : len;
      const x0 = (maxW - widths[ri]) / 2;
      return row.seats.map((seat, si) => ({
        seat,
        x: x0 + si * step + (len > 6 && si >= left ? MAP_AISLE : 0),
        y: 14 + ri * MAP_ROW,
      }));
    });
    return { dots, w: maxW, h: 14 + rows.length * MAP_ROW };
  }, [rows]);

  return (
    <svg
      className="cinema-3d-minimap-svg"
      viewBox={`-4 -2 ${layout.w + 8} ${layout.h + 4}`}
      role="img"
      aria-label={t("Hall mini map")}
    >
      <path
        d={`M ${layout.w * 0.1} 7 Q ${layout.w / 2} 0 ${layout.w * 0.9} 7`}
        fill="none"
        stroke="#c79ab8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {layout.dots.map(({ seat, x, y }) => {
        const selected = selectedIds.has(seat.id);
        const free = isFree(seat);
        const fill = selected ? COLORS.selected : free ? COLORS.available : "#3a3450";
        return (
          <g key={seat.id}>
            <rect
              x={x}
              y={y}
              width={MAP_DOT}
              height={MAP_DOT - 1}
              rx={1.5}
              fill={fill}
              style={{ cursor: free || selected ? "pointer" : "default" }}
              onClick={() => onPick(seat)}
            >
              <title>{`${seat.label} · ${formatPrice(seat.price)}`}</title>
            </rect>
            {seat.id === viewSeatId && (
              <rect
                x={x - 1.5}
                y={y - 1.5}
                width={MAP_DOT + 3}
                height={MAP_DOT + 2}
                rx={2.5}
                fill="none"
                stroke="#fff"
                strokeWidth="1.2"
                pointerEvents="none"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Joystick({ joyRef }) {
  const base = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (e) => {
    const el = base.current;
    if (!el || !el.hasPointerCapture(e.pointerId)) return;
    const r = el.getBoundingClientRect();
    let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    joyRef.current = { x, y };
    setKnob({ x, y });
  };
  const start = (e) => {
    e.preventDefault();
    e.stopPropagation();
    base.current.setPointerCapture(e.pointerId);
    move(e);
  };
  const end = () => {
    joyRef.current = null;
    setKnob({ x: 0, y: 0 });
  };
  return (
    <div
      ref={base}
      className="cinema-3d-joystick"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label={t("Joystick")}
    >
      <span style={{ transform: `translate(${knob.x * 28}px, ${knob.y * 28}px)` }} />
    </div>
  );
}

function CinemaHall3D({ seats, selectedSeats, onToggle }) {
  const [showMap, setShowMap] = useState(() => typeof window === "undefined" || window.innerWidth > 600);
  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);
  const [viewSeatId, setViewSeatId] = useState(null);
  const [walking, setWalking] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const joyRef = useRef(null);
  const [coarse] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches);
  const [resetKey, setResetKey] = useState(0);
  const resetView = useCallback(() => {
    setWalking(false);
    setViewSeatId(null);
    setResetKey((k) => k + 1);
  }, []);
  const showSeat = useCallback((id) => {
    setWalking(false);
    setViewSeatId(id);
  }, []);
  const startWalk = useCallback(() => {
    setViewSeatId(null);
    setWalking(true);
  }, []);
  const lastSelected = selectedSeats[selectedSeats.length - 1] || null;
  const viewSeat = viewSeatId ? seats.find((s) => s.id === viewSeatId) : null;

  const pickFromMap = useCallback((seat) => {
    const selected = selectedIds.has(seat.id);
    if (!selected && !isFree(seat)) return;
    onToggle(seat);
    if (!selected) showSeat(seat.id);
  }, [selectedIds, onToggle, showSeat]);

  useEffect(() => {
    function onKey(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
      if (e.key === "Escape" && fullscreen && !viewSeatId && !walking) {
        setFullscreen(false);
      } else if (e.key === "Escape" || e.key === "r" || e.key === "R") {
        resetView();
      } else if ((e.key === "v" || e.key === "V") && lastSelected) {
        showSeat(lastSelected.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lastSelected, resetView, showSeat, fullscreen, viewSeatId, walking]);

  useEffect(() => {
    if (!fullscreen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [fullscreen]);

  const total = selectedSeats.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const continueBooking = () => {
    setFullscreen(false);
    requestAnimationFrame(() => {
      document.querySelector(".booking-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className={`scheme-box cinema-3d-box${fullscreen ? " is-fullscreen" : ""}`}>
      <div className="cinema-3d-toolbar">
        <span className="cinema-3d-hint">
          {walking
            ? t("WASD or arrows to walk, drag to look around, click a seat to select · Esc to exit")
            : viewSeat
            ? t("Drag to look around · Esc to return to the hall")
            : t("Drag to rotate, scroll to zoom. Click a seat to select, double-click to see the view from it")}
        </span>
      </div>
      <div className="cinema-3d-canvas">
        <div className="cinema-3d-overlay">
          {walking && <span className="cinema-3d-badge">{t("Walking around the hall")}</span>}
          {viewSeat && (
            <span className="cinema-3d-badge">
              {t("View from")} {viewSeat.label} · {formatPrice(viewSeat.price)}
            </span>
          )}
          <div className="cinema-3d-actions">
            {viewSeat || walking ? (
              <button type="button" onClick={resetView}>← {t("Back to hall")}</button>
            ) : (
              <button
                type="button"
                disabled={!lastSelected}
                title={lastSelected ? "" : t("Select a seat first")}
                onClick={() => lastSelected && showSeat(lastSelected.id)}
              >
                {t("View from seat")}
              </button>
            )}
            {!viewSeat && !walking && (
              <button type="button" onClick={startWalk}>{t("Walk around")}</button>
            )}
            {!viewSeat && !walking && (
              <button type="button" onClick={resetView}>{t("Reset view")}</button>
            )}
            <button
              type="button"
              aria-pressed={fullscreen}
              title={fullscreen ? t("Exit full screen") : t("Full screen")}
              onClick={() => setFullscreen((v) => !v)}
            >
              {fullscreen ? "✕" : "⛶"}
            </button>
          </div>
        </div>
        {walking && coarse && <Joystick joyRef={joyRef} />}
        <div className="cinema-3d-minimap">
          <button
            type="button"
            className="cinema-3d-minimap-toggle"
            aria-expanded={showMap}
            onClick={() => setShowMap((v) => !v)}
          >
            {showMap ? t("Hide map") : t("Show map")}
          </button>
          {showMap && (
            <MiniMap seats={seats} selectedIds={selectedIds} viewSeatId={viewSeatId} onPick={pickFromMap} />
          )}
        </div>
        <Canvas
          dpr={[1, 1.6]}
          gl={{
            preserveDrawingBuffer: true,
            antialias: false,
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: [0, 10, 18], fov: 55, near: 0.05, far: 90 }}
        >
          <Scene
            seats={seats}
            selectedSeats={selectedSeats}
            onToggle={onToggle}
            viewSeatId={viewSeatId}
            onViewSeat={showSeat}
            resetKey={resetKey}
            walking={walking}
            joyRef={joyRef}
          />
        </Canvas>
      </div>
      {fullscreen ? (
        <aside className="cinema-3d-panel">
          <h3>{t("Your seats")}</h3>
          {selectedSeats.length === 0 ? (
            <p className="muted small">{t("Click a seat in the hall to select it")}</p>
          ) : (
            <ul className="picked-seats">
              {selectedSeats.map((s) => (
                <li key={s.id} className="picked-seat">
                  <span>{s.label}</span>
                  <b>{formatPrice(s.price)}</b>
                  <button
                    type="button"
                    className="icon-button picked-seat-remove"
                    aria-label={t("Remove")}
                    onClick={() => onToggle(s)}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="cinema-3d-total">
            <span>{t("Total")}</span>
            <b>{formatPrice(total)}</b>
          </div>
          <button
            type="button"
            className="cinema-3d-continue"
            disabled={selectedSeats.length === 0}
            onClick={continueBooking}
          >
            {t("Continue")}
          </button>
          <SeatLegend />
        </aside>
      ) : (
        <SeatLegend />
      )}
    </div>
  );
}

export default CinemaHall3D;

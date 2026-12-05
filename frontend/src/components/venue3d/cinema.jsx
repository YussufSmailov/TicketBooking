import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import * as THREE from "three";
import { groupSeatsByRow } from "../../seats";
import { BULB, canvasTexture, noRaycast, wavyPlane } from "./common";

RectAreaLightUniformsLib.init();

const SEAT_W = 0.6;
const SEAT_GAP = 0.08;
const ROW_DEPTH = 1.1;
const ROW_RISE = 0.34;
const AISLE_W = 1.2;
const ROOM_H = 10.5;
const SCREEN_H = 6;
const SCREEN_BOTTOM = 1.4;
const HOUSE = { overview: 0.7, walk: 0.6, seat: 0.22 };
const LED = new THREE.Color(2.4, 1.3, 0.35);
const SCONCE = new THREE.Color(2.2, 1.4, 0.7);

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

function RowLabels({ rows }) {
  const labels = useMemo(() => rows.map((row, ri) => {
    const len = row.seats.length;
    const hasAisle = len > 6;
    const leftCount = hasAisle ? Math.ceil(len / 2) : len;
    const totalW = hasAisle
      ? leftCount * (SEAT_W + SEAT_GAP) + AISLE_W + (len - leftCount) * (SEAT_W + SEAT_GAP) - SEAT_GAP
      : len * (SEAT_W + SEAT_GAP) - SEAT_GAP;
    const tex = canvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = "#6666aa";
      ctx.font = "bold 36px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(row.rowNumber), 32, 32);
    });
    return { key: row.rowNumber, tex, pos: [-(totalW / 2 + 0.9), ri * ROW_RISE + 0.5, (ri + 1) * ROW_DEPTH + 1.5] };
  }), [rows]);

  return labels.map((l) => (
    <sprite key={l.key} position={l.pos} scale={[0.4, 0.4, 1]}>
      <spriteMaterial map={l.tex} transparent depthTest={false} />
    </sprite>
  ));
}

export function CinemaEnvironment({ layout, mode }) {
  const { rows, roomWidth, roomDepth, maxRowW } = layout;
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

  return (
    <>
      <color attach="background" args={["#030305"]} />
      <HouseLights target={HOUSE[mode]} sconceMat={sconceMat} roomWidth={roomWidth} roomDepth={roomDepth} />
      <Room width={roomWidth} depth={roomDepth} sconceMat={sconceMat} />
      <StarCeiling width={roomWidth} depth={roomDepth} />
      <Stage screenWidth={maxRowW + 1.5} />
      <Curtains screenWidth={maxRowW + 1.5} />
      <SteppedFloor rows={rows} maxWidth={maxRowW + 2} depth={roomDepth} />
      <ScreenPanel width={maxRowW + 1.5} />
      <ExitSigns width={roomWidth} depth={roomDepth} />
      <ProjectorBeam depth={roomDepth} screenWidth={maxRowW + 1.5} />
      {mode === "overview" && <RowLabels rows={rows} />}
    </>
  );
}

export function cinemaLayout(seats) {
  const rows = groupSeatsByRow(seats);
  const maxLen = Math.max(...rows.map((r) => r.seats.length));
  const maxRowW = maxLen * (SEAT_W + SEAT_GAP);
  const roomDepth = rows.length * ROW_DEPTH + 3;
  const roomWidth = maxRowW + 2;
  const hw = roomWidth / 2 + 2;

  const allSeats = rows.flatMap((row, ri) => {
    const len = row.seats.length;
    const hasAisle = len > 6;
    const leftCount = hasAisle ? Math.ceil(len / 2) : len;
    const totalW = hasAisle
      ? leftCount * (SEAT_W + SEAT_GAP) + AISLE_W + (len - leftCount) * (SEAT_W + SEAT_GAP) - SEAT_GAP
      : len * (SEAT_W + SEAT_GAP) - SEAT_GAP;
    return row.seats.map((seat, si) => ({
      ...seat,
      _kind: "chair",
      _rot: 0,
      _pos: [
        -totalW / 2 + si * (SEAT_W + SEAT_GAP) + SEAT_W / 2 + (hasAisle && si >= leftCount ? AISLE_W : 0),
        ri * ROW_RISE,
        (ri + 1) * ROW_DEPTH + 1.5,
      ],
    }));
  });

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

  const overviewPos = new THREE.Vector3(0, 9.5, roomDepth + 4.5);
  const overviewTarget = new THREE.Vector3(0, 1, roomDepth * 0.35);

  return {
    allSeats,
    rows,
    roomWidth,
    roomDepth,
    maxRowW,
    palette: { available: "#a3263a" },
    focus: new THREE.Vector3(0, SCREEN_BOTTOM + SCREEN_H / 2, 0),
    eyeHeight: 1.2,
    bounds: new THREE.Box3(
      new THREE.Vector3(-(hw - 0.4), 0.5, 0.3),
      new THREE.Vector3(hw - 0.4, ROOM_H - 0.4, roomDepth + 5.5),
    ),
    intro: { pos: new THREE.Vector3(0, 4, roomDepth + 5), target: new THREE.Vector3(0, 3, 0) },
    overview: { pos: overviewPos, target: overviewTarget },
    limits: {
      minDistance: 3,
      maxDistance: overviewPos.distanceTo(overviewTarget) * 1.25,
      polar: [0.18 * Math.PI, 0.47 * Math.PI],
      azimuth: [-0.35 * Math.PI, 0.35 * Math.PI],
    },
    walk: {
      blocks,
      bounds: { xMax: hw - 0.4, zMin: 1.2, zMax: roomDepth + 5.5 },
      start: { x: 0, z: rows.length * ROW_DEPTH + 1.5 + 1.4 },
      floorY: (z) => {
        const ri = Math.round((z - 1.5) / ROW_DEPTH - 1);
        return Math.min(Math.max(ri, 0), rows.length - 1) * ROW_RISE;
      },
    },
    map: { kind: "screen", width: maxRowW + 1.5 },
  };
}

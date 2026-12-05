import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import CameraControlsImpl from "camera-controls";
import * as THREE from "three";
import { groupSeatsByRow, isFree } from "../seats";
import { formatPrice } from "../format";
import { t } from "../i18n";
import SeatLegend from "./SeatLegend";

const SEAT_W = 0.6;
const SEAT_GAP = 0.08;
const ROW_DEPTH = 1.1;
const ROW_RISE = 0.28;
const AISLE_W = 1.2;

function getColors() {
  const root = getComputedStyle(document.documentElement);
  const scheme = root.getPropertyValue("color-scheme").trim();
  const dark = scheme !== "light";
  return {
    dark,
    available: dark ? "#c83030" : "#b03025",
    selected: root.getPropertyValue("--accent").trim() || "#eea23e",
    taken: dark ? "#3a3450" : "#a0a4ac",
    seatBase: dark ? "#2a2438" : "#555",
    floor: dark ? "#2a2438" : "#c0bcc8",
    stepFace: dark ? "#342e48" : "#a0a0b0",
    wall: dark ? "#0a0814" : "#c8c5d0",
    ceiling: dark ? "#060412" : "#d8d5e0",
    screen: "#e8e4dc",
    screenGlow: dark ? "#6688bb" : "#7788aa",
    aisleLed: dark ? "#ff6600" : "#cc8830",
    bg: dark ? "#020108" : "#b0adb8",
    fog: dark ? "#020108" : "#b0adb8",
    curtain: dark ? "#5a0e1c" : "#903040",
    exitSign: "#22cc44",
  };
}

function SeatChair({ color, baseColor, hovered, emissiveColor }) {
  const cushion = useMemo(() => new THREE.Color(color), [color]);
  const arm = useMemo(() => new THREE.Color(baseColor), [baseColor]);
  const emissive = useMemo(() => new THREE.Color(emissiveColor || color), [emissiveColor, color]);
  const scale = hovered ? 1.08 : 1;
  const ei = hovered ? 0.8 : 0.45;

  return (
    <group scale={scale} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.12, 8]} />
        <meshStandardMaterial color={arm} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[SEAT_W * 0.82, 0.06, 0.44]} />
        <meshStandardMaterial color={arm} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.24, 0.02]} castShadow>
        <boxGeometry args={[SEAT_W * 0.72, 0.1, 0.38]} />
        <meshStandardMaterial color={cushion} emissive={emissive} emissiveIntensity={ei} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.52, -0.18]} castShadow>
        <boxGeometry args={[SEAT_W * 0.82, 0.52, 0.05]} />
        <meshStandardMaterial color={cushion} emissive={emissive} emissiveIntensity={ei * 0.7} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.52, -0.14]} castShadow>
        <boxGeometry args={[SEAT_W * 0.68, 0.44, 0.04]} />
        <meshStandardMaterial color={cushion} emissive={emissive} emissiveIntensity={ei} roughness={0.92} />
      </mesh>
      <mesh position={[-SEAT_W * 0.4, 0.34, -0.04]}>
        <boxGeometry args={[0.045, 0.05, 0.4]} />
        <meshStandardMaterial color={arm} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[-SEAT_W * 0.4, 0.38, -0.04]}>
        <boxGeometry args={[0.065, 0.02, 0.42]} />
        <meshStandardMaterial color={arm} roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh position={[SEAT_W * 0.4, 0.34, -0.04]}>
        <boxGeometry args={[0.045, 0.05, 0.4]} />
        <meshStandardMaterial color={arm} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[SEAT_W * 0.4, 0.38, -0.04]}>
        <boxGeometry args={[0.065, 0.02, 0.42]} />
        <meshStandardMaterial color={arm} roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh position={[SEAT_W * 0.4, 0.4, 0.14]}>
        <cylinderGeometry args={[0.04, 0.035, 0.05, 8]} />
        <meshStandardMaterial color={arm} roughness={0.35} metalness={0.5} />
      </mesh>
    </group>
  );
}

function Seat({ seat, selected, taken, colors, onToggle, onView, onHover, onOut }) {
  const [hov, setHov] = useState(false);
  const color = selected ? colors.selected : taken ? colors.taken : colors.available;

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
    if (!taken || selected) onToggle(seat);
  }, [seat, taken, selected, onToggle]);

  const dbl = useCallback((e) => {
    e.stopPropagation();
    if (!taken || selected) onView(seat.id);
  }, [seat.id, taken, selected, onView]);

  return (
    <group position={seat._pos} onPointerOver={over} onPointerOut={out} onClick={click} onDoubleClick={dbl}>
      <SeatChair
        color={color}
        baseColor={colors.seatBase}
        hovered={hov && !taken}
        emissiveColor={taken ? "#000000" : selected ? colors.selected : colors.available}
      />
    </group>
  );
}

function ScreenPanel({ width, colors }) {
  const screenTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 1024;
    const ctx = c.getContext("2d");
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
      const sx = Math.random() * 2048;
      const sy = Math.random() * 600;
      const r = Math.random() * 2 + 0.4;
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7 + 0.3})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonGrad = ctx.createRadialGradient(1500, 350, 20, 1500, 350, 80);
    moonGrad.addColorStop(0, "rgba(200,220,255,0.5)");
    moonGrad.addColorStop(0.5, "rgba(100,140,220,0.15)");
    moonGrad.addColorStop(1, "rgba(50,80,160,0)");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(1500, 350, 80, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(220,230,255,0.7)";
    ctx.beginPath();
    ctx.arc(1500, 350, 30, 0, Math.PI * 2);
    ctx.fill();

    const ridge = (base, amp, freq, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 1024);
      for (let x = 0; x <= 2048; x += 16) {
        const y = base - Math.abs(Math.sin(x * freq) * amp + Math.sin(x * freq * 2.7) * amp * 0.4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(2048, 1024);
      ctx.fill();
    };
    ridge(830, 140, 0.004, "#3a2050");
    ridge(900, 90, 0.007, "#1c1028");
    ridge(960, 50, 0.012, "#0a0612");

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    // BackSide on cylinder mirrors U
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    return t;
  }, []);

  const radius = 22;
  const height = 5.0;
  const arc = width / radius;

  return (
    <group>
      <mesh position={[0, 0.4 + height / 2, radius]}>
        <cylinderGeometry args={[radius, radius, height, 64, 1, true, Math.PI - arc / 2, arc]} />
        <meshBasicMaterial map={screenTex} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3, 3]} intensity={10} color="#c79ab8" distance={40} decay={1.5} />
      <pointLight position={[-width * 0.3, 2.5, 3]} intensity={4} color="#8a7ac0" distance={30} decay={1.5} />
      <pointLight position={[width * 0.3, 2.5, 3]} intensity={4} color="#8a7ac0" distance={30} decay={1.5} />
    </group>
  );
}

function ProjectorBeam({ depth }) {
  const beamRef = useRef();

  const beamGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(2.5, depth * 0.85, 16, 1, true);
    return geo;
  }, [depth]);

  return (
    <group position={[0, 13.2, depth * 0.5]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
      <mesh geometry={beamGeo} ref={beamRef}>
        <meshBasicMaterial
          color="#8899cc"
          transparent
          opacity={0.015}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Room({ width, depth, colors }) {
  const hw = width / 2 + 2;
  const h = 14;
  const wallDepth = depth + 12;

  return (
    <group>
      <mesh position={[-hw, h / 2, wallDepth / 2 - 2]}>
        <boxGeometry args={[0.15, h, wallDepth]} />
        <meshBasicMaterial color={colors.wall} />
      </mesh>
      <mesh position={[hw, h / 2, wallDepth / 2 - 2]}>
        <boxGeometry args={[0.15, h, wallDepth]} />
        <meshBasicMaterial color={colors.wall} />
      </mesh>
      <mesh position={[0, h / 2, depth + 6]}>
        <boxGeometry args={[hw * 2 + 0.3, h, 0.15]} />
        <meshBasicMaterial color={colors.wall} />
      </mesh>
      <mesh position={[0, h, wallDepth / 2 - 2]}>
        <boxGeometry args={[hw * 2 + 0.3, 0.1, wallDepth]} />
        <meshBasicMaterial color={colors.ceiling} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          {[0.25, 0.5, 0.75].map((frac) => (
            <mesh key={frac} position={[side * (hw - 0.3), 8, depth * frac]}>
              <boxGeometry args={[0.6, 0.08, 0.08]} />
              <meshBasicMaterial color="#332244" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function WallSconces({ width, depth }) {
  const hw = width / 2 + 1.9;
  const positions = [];
  for (let i = 0; i < 4; i++) {
    const z = depth * (0.2 + i * 0.2);
    positions.push([-hw, 5, z]);
    positions.push([hw, 5, z]);
  }

  return (
    <group>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh>
            <boxGeometry args={[0.12, 0.3, 0.1]} />
            <meshBasicMaterial color="#221133" />
          </mesh>
          <mesh position={[pos[0] > 0 ? -0.1 : 0.1, 0, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#ffaa66" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StarCeiling({ width, depth }) {
  const geo = useMemo(() => {
    const positions = [];
    const hw = width / 2 + 1;
    for (let i = 0; i < 350; i++) {
      positions.push(
        (Math.random() - 0.5) * hw * 2,
        13.2 + Math.random() * 0.6,
        Math.random() * (depth + 4)
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return g;
  }, [width, depth]);

  return (
    <points geometry={geo}>
      <pointsMaterial color="#aabbff" size={0.05} transparent opacity={0.5} sizeAttenuation toneMapped={false} />
    </points>
  );
}

function Curtains({ width, colors }) {
  const hw = width / 2;
  const curtainFolds = useMemo(() => {
    const folds = [];
    const count = 12;
    for (let i = 0; i < count; i++) {
      folds.push({
        y: 3.0,
        height: 6.0 + Math.sin(i * 0.8) * 0.3,
        z: 0.3 + Math.sin(i * 1.2) * 0.08,
        width: 0.08 + Math.random() * 0.03,
      });
    }
    return folds;
  }, []);

  return (
    <group>
      <mesh position={[-(hw + 0.2), 3.0, 0.3]}>
        <boxGeometry args={[0.4, 6.0, 1.8]} />
        <meshStandardMaterial color={colors.curtain} roughness={0.95} emissive={colors.curtain} emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[(hw + 0.2), 3.0, 0.3]}>
        <boxGeometry args={[0.4, 6.0, 1.8]} />
        <meshStandardMaterial color={colors.curtain} roughness={0.95} emissive={colors.curtain} emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0, 5.8, 0.3]}>
        <boxGeometry args={[width + 0.9, 0.5, 2.0]} />
        <meshStandardMaterial color={colors.curtain} roughness={0.9} emissive={colors.curtain} emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 6.2, 0.3]}>
        <boxGeometry args={[width + 1.4, 0.15, 2.2]} />
        <meshStandardMaterial color="#1a0a10" roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  );
}

function ExitSigns({ width, depth, colors }) {
  const hw = width / 2 + 1.8;

  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0a3318";
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 88, 6);
    ctx.fill();
    ctx.strokeStyle = "#33cc55";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 80, 4);
    ctx.stroke();
    ctx.fillStyle = "#44ff66";
    ctx.font = "bold 52px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", 128, 48);
    return new THREE.CanvasTexture(c);
  }, []);

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <sprite position={[side * hw, 5.5, depth * 0.6]} scale={[0.9, 0.35, 1]}>
            <spriteMaterial map={tex} transparent toneMapped={false} />
          </sprite>
        </group>
      ))}
    </group>
  );
}

function SteppedFloor({ rows: rowData, maxWidth, colors }) {
  return (
    <group>
      {rowData.map((row, ri) => {
        const len = row.seats.length;
        const hasAisle = len > 6;
        const leftCount = hasAisle ? Math.ceil(len / 2) : len;
        const rightCount = hasAisle ? len - leftCount : 0;
        const leftW = leftCount * (SEAT_W + SEAT_GAP);
        const rightW = rightCount * (SEAT_W + SEAT_GAP);
        const totalW = hasAisle ? leftW + AISLE_W + rightW : leftW;
        const stepW = Math.max(totalW, maxWidth * 0.6) + 1.5;
        const z = (ri + 1) * ROW_DEPTH + 1.5;
        const y = ri * ROW_RISE;

        return (
          <group key={ri}>
            <mesh position={[0, y - 0.02, z]} receiveShadow>
              <boxGeometry args={[stepW, 0.04, ROW_DEPTH * 0.95]} />
              <meshStandardMaterial color={colors.floor} roughness={0.95} />
            </mesh>
            {ri > 0 && (
              <mesh position={[0, y - ROW_RISE / 2, z - ROW_DEPTH * 0.47]}>
                <boxGeometry args={[stepW, ROW_RISE, 0.04]} />
                <meshStandardMaterial color={colors.stepFace} roughness={0.9} />
              </mesh>
            )}
            {ri > 0 && (
              <mesh position={[0, y - ROW_RISE + 0.02, z - ROW_DEPTH * 0.44]}>
                <boxGeometry args={[stepW * 0.92, 0.015, 0.015]} />
                <meshBasicMaterial color={colors.aisleLed} toneMapped={false} />
              </mesh>
            )}
            {hasAisle && (
              <mesh position={[0, y - 0.01, z]}>
                <boxGeometry args={[AISLE_W * 0.6, 0.015, ROW_DEPTH * 0.5]} />
                <meshBasicMaterial color="#221133" toneMapped={false} opacity={0.3} transparent />
              </mesh>
            )}
          </group>
        );
      })}
      <mesh position={[0, -0.04, 1]} receiveShadow>
        <boxGeometry args={[maxWidth + 4, 0.04, 2.5]} />
        <meshStandardMaterial color={colors.floor} roughness={0.95} />
      </mesh>
    </group>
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

const SCREEN_CENTER = new THREE.Vector3(0, 2.9, 0);
const EYE_HEIGHT = 1.1;
const { ACTION } = CameraControlsImpl;

function CameraRig({ viewSeat, resetKey, roomWidth, roomDepth }) {
  const cc = useRef();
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
      new THREE.Vector3(hw - 0.4, 13.5, roomDepth + 5.5),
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
    c.setLookAt(0, 4, roomDepth + 5, 0, 3, 0, false);
    c.setLookAt(...overview.pos.toArray(), ...overview.target.toArray(), true)
      .then(() => applyOverviewLimits(c));
  }, [roomWidth, roomDepth, overview, applyOverviewLimits]);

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

function Scene({ seats, selectedSeats, onToggle, viewSeatId, onViewSeat, resetKey }) {
  const [hovered, setHovered] = useState(null);
  const colors = useMemo(() => getColors(), []);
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

  const hover = useCallback((s) => setHovered(s), []);
  const unhover = useCallback(() => setHovered(null), []);

  return (
    <>
      <color attach="background" args={[colors.bg]} />
      <fog attach="fog" args={[colors.fog, 18, 50]} />

      <ambientLight intensity={0.6} color="#9999cc" />
      <hemisphereLight args={["#555577", colors.floor, 0.6]} />
      <directionalLight position={[0, 13, 10]} intensity={1.5} color="#9999bb" castShadow />

      <pointLight position={[-roomWidth * 0.3, 7, roomDepth * 0.4]} intensity={4} color="#ffd8bb" distance={25} decay={1.5} />
      <pointLight position={[roomWidth * 0.3, 7, roomDepth * 0.4]} intensity={4} color="#ffd8bb" distance={25} decay={1.5} />
      <pointLight position={[0, 7, roomDepth * 0.8]} intensity={3} color="#8899cc" distance={25} decay={1.5} />

      <Room width={roomWidth} depth={roomDepth} colors={colors} />
      <StarCeiling width={roomWidth} depth={roomDepth} />
      <Curtains width={maxRowW + 1.5} colors={colors} />
      <SteppedFloor rows={rows} maxWidth={maxRowW + 2} colors={colors} />
      <ScreenPanel width={maxRowW + 1.5} colors={colors} />
      <ExitSigns width={roomWidth} depth={roomDepth} colors={colors} />
      <WallSconces width={roomWidth} depth={roomDepth} />
      <ProjectorBeam depth={roomDepth} />

      {allSeats.map((seat) => (
        <Seat
          key={seat.id}
          seat={seat}
          selected={selIds.has(seat.id)}
          taken={!isFree(seat) && !selIds.has(seat.id)}
          colors={colors}
          onToggle={toggle}
          onView={onViewSeat}
          onHover={hover}
          onOut={unhover}
        />
      ))}

      {!viewSeat && rows.map((row, ri) => {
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
      <CameraRig viewSeat={viewSeat} resetKey={resetKey} roomWidth={roomWidth} roomDepth={roomDepth} />

      <EffectComposer>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.35}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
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
        const fill = selected ? "var(--accent, #eea23e)" : free ? "#c83030" : "#3a3450";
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

function CinemaHall3D({ seats, selectedSeats, onToggle }) {
  const [showMap, setShowMap] = useState(() => typeof window === "undefined" || window.innerWidth > 600);
  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);
  const [viewSeatId, setViewSeatId] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const resetView = useCallback(() => {
    setViewSeatId(null);
    setResetKey((k) => k + 1);
  }, []);
  const lastSelected = selectedSeats[selectedSeats.length - 1] || null;
  const viewSeat = viewSeatId ? seats.find((s) => s.id === viewSeatId) : null;

  const pickFromMap = useCallback((seat) => {
    const selected = selectedIds.has(seat.id);
    if (!selected && !isFree(seat)) return;
    onToggle(seat);
    if (!selected) setViewSeatId(seat.id);
  }, [selectedIds, onToggle]);

  useEffect(() => {
    function onKey(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
      if (e.key === "Escape" || e.key === "r" || e.key === "R") {
        resetView();
      } else if ((e.key === "v" || e.key === "V") && lastSelected) {
        setViewSeatId(lastSelected.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lastSelected, resetView]);

  return (
    <div className="scheme-box cinema-3d-box">
      <div className="cinema-3d-toolbar">
        <span className="cinema-3d-hint">
          {viewSeat
            ? t("Drag to look around · Esc to return to the hall")
            : t("Drag to rotate, scroll to zoom. Click a seat to select, double-click to see the view from it")}
        </span>
      </div>
      <div className="cinema-3d-canvas">
        <div className="cinema-3d-overlay">
          {viewSeat && (
            <span className="cinema-3d-badge">
              {t("View from")} {viewSeat.label} · {formatPrice(viewSeat.price)}
            </span>
          )}
          <div className="cinema-3d-actions">
            {viewSeat ? (
              <button type="button" onClick={resetView}>← {t("Back to hall")}</button>
            ) : (
              <button
                type="button"
                disabled={!lastSelected}
                title={lastSelected ? "" : t("Select a seat first")}
                onClick={() => lastSelected && setViewSeatId(lastSelected.id)}
              >
                {t("View from seat")}
              </button>
            )}
            {!viewSeat && (
              <button type="button" onClick={resetView}>{t("Reset view")}</button>
            )}
          </div>
        </div>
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
          shadows
          gl={{
            preserveDrawingBuffer: true,
            antialias: true,
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: [0, 10, 18], fov: 54, near: 0.1, far: 80 }}
        >
          <Scene
            seats={seats}
            selectedSeats={selectedSeats}
            onToggle={onToggle}
            viewSeatId={viewSeatId}
            onViewSeat={setViewSeatId}
            resetKey={resetKey}
          />
        </Canvas>
      </div>
      <SeatLegend />
    </div>
  );
}

export default CinemaHall3D;

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AimedSpot, canvasTexture, noRaycast } from "./common";

const STAGE_W = 18;
const STAGE_D = 7;
const STAGE_H = 1.4;
const WALL_W = 16;
const WALL_H = 7.5;
const CENTER = new THREE.Vector3(0, 0, -2);
const TRIBUNE_RISE = 0.45;
const BEAM_COLORS = ["#ff3fa4", "#3fd0ff", "#a96bff", "#ffcf4a"];
const LED_EDGE = new THREE.Color(2.2, 0.6, 2.4);
const SPOT_L = [-3, 0, -3];
const SPOT_R = [3, 0, -3];

function groupByZone(seats) {
  const zones = new Map();
  seats.forEach((s) => {
    const key = s.zone || "Tribune";
    if (!zones.has(key)) zones.set(key, new Map());
    const rows = zones.get(key);
    if (!rows.has(s.row)) rows.set(s.row, []);
    rows.get(s.row).push(s);
  });
  zones.forEach((rows) => rows.forEach((list) => list.sort((a, b) => a.number - b.number)));
  return zones;
}

function sortedRows(rowsMap) {
  return [...rowsMap.entries()].sort((a, b) => a[0] - b[0]).map(([, list]) => list);
}

export function concertLayout(seats) {
  const zones = groupByZone(seats);
  const allSeats = [];
  let z = 3;

  const vip = zones.get("VIP");
  if (vip) {
    sortedRows(vip).forEach((list, ri) => {
      const spacing = 0.68;
      list.forEach((s, i) => {
        allSeats.push({ ...s, _kind: "chair", _rot: 0, _pos: [(i - (list.length - 1) / 2) * spacing, 0, z + ri * 1.0] });
      });
    });
    z += vip.size * 1.0 + 1.4;
  }
  const vipEnd = z - 1.4;

  const fan = zones.get("Fan zone");
  if (fan) {
    sortedRows(fan).forEach((list, ri) => {
      const spacing = 0.8;
      list.forEach((s, i) => {
        allSeats.push({ ...s, _kind: "stand", _rot: 0, _pos: [(i - (list.length - 1) / 2) * spacing, 0, z + ri * 0.8] });
      });
    });
    z += fan.size * 0.8 + 2.2;
  }

  const tiers = [];
  const tribuneRows = [];
  zones.forEach((rows, name) => {
    if (name !== "VIP" && name !== "Fan zone") tribuneRows.push(...sortedRows(rows));
  });
  const r0 = z - CENTER.z + 1;
  tribuneRows.forEach((list, ri) => {
    const radius = r0 + ri * 1.0;
    const y = 1.0 + ri * TRIBUNE_RISE;
    const stepAngle = 0.68 / radius;
    const span = stepAngle * list.length;
    list.forEach((s, i) => {
      const a = (i - (list.length - 1) / 2) * stepAngle;
      allSeats.push({
        ...s,
        _kind: "chair",
        _rot: a,
        _pos: [CENTER.x + radius * Math.sin(a), y, CENTER.z + radius * Math.cos(a)],
      });
    });
    tiers.push({ inner: radius - 0.5, outer: radius + 0.5, height: y, span: span + 0.3 });
  });

  const outerR = (tiers.length ? tiers[tiers.length - 1].outer : z) + 4;
  const arenaR = Math.max(outerR + 6, 30);
  const overviewPos = new THREE.Vector3(0, 13, CENTER.z + outerR + 4);
  const overviewTarget = new THREE.Vector3(0, 1, vipEnd * 0.6);

  return {
    allSeats,
    tiers,
    arenaR,
    palette: { available: "#8a49b5" },
    focus: new THREE.Vector3(0, STAGE_H + WALL_H / 2, -STAGE_D + 0.5),
    eyeHeight: 1.2,
    bounds: new THREE.Box3(
      new THREE.Vector3(-(arenaR - 2), 0.5, -STAGE_D + 0.5),
      new THREE.Vector3(arenaR - 2, 20, CENTER.z + arenaR - 2),
    ),
    intro: { pos: new THREE.Vector3(0, 3, CENTER.z + outerR + 8), target: new THREE.Vector3(0, 4, -STAGE_D) },
    overview: { pos: overviewPos, target: overviewTarget },
    limits: {
      minDistance: 4,
      maxDistance: overviewPos.distanceTo(overviewTarget) * 1.3,
      polar: [0.15 * Math.PI, 0.47 * Math.PI],
      azimuth: [-0.45 * Math.PI, 0.45 * Math.PI],
    },
    walk: null,
    map: { kind: "stage", width: STAGE_W, z0: -STAGE_D, z1: 0 },
  };
}

function tierGeometry({ inner, outer, height, span }) {
  const shape = new THREE.Shape();
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const a = -span / 2 + (span * i) / steps;
    const x = CENTER.x + outer * Math.sin(a);
    const zz = CENTER.z + outer * Math.cos(a);
    if (i === 0) shape.moveTo(x, -zz);
    else shape.lineTo(x, -zz);
  }
  for (let i = steps; i >= 0; i--) {
    const a = -span / 2 + (span * i) / steps;
    shape.lineTo(CENTER.x + inner * Math.sin(a), -(CENTER.z + inner * Math.cos(a)));
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

function Tiers({ tiers }) {
  const geos = useMemo(() => tiers.map(tierGeometry), [tiers]);
  return geos.map((g, i) => (
    <mesh key={i} geometry={g}>
      <meshStandardMaterial color="#15131c" roughness={0.85} />
    </mesh>
  ));
}

function makeWallTexture() {
  const tex = canvasTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#2a0a4a");
    g.addColorStop(0.5, "#b0127a");
    g.addColorStop(1, "#0a3a7a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + (i % 4) * 0.04})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(w / 2, h * 1.1, 60 + i * 34, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "bold 150px Impact, 'Bebas Neue', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIVE", w / 2, h / 2);
  });
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function LedWall() {
  const tex = useMemo(makeWallTexture, []);
  const side = useMemo(() => {
    const t = tex.clone();
    t.needsUpdate = true;
    return t;
  }, [tex]);
  useFrame((_, dt) => {
    side.offset.x = (side.offset.x + dt * 0.05) % 1;
  });
  return (
    <group>
      <mesh position={[0, STAGE_H + 0.3 + WALL_H / 2, -STAGE_D + 0.2]}>
        <planeGeometry args={[WALL_W, WALL_H]} />
        <meshBasicMaterial map={tex} color={new THREE.Color(1.3, 1.3, 1.3)} toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (STAGE_W / 2 + 3), STAGE_H + 4.5, -STAGE_D + 1.5]} rotation={[0, -s * 0.35, 0]}>
          <planeGeometry args={[4, 6.5]} />
          <meshBasicMaterial map={side} color={new THREE.Color(1.1, 1.1, 1.1)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function StageBlock() {
  return (
    <group>
      <mesh position={[0, STAGE_H / 2, -STAGE_D / 2]}>
        <boxGeometry args={[STAGE_W, STAGE_H, STAGE_D]} />
        <meshStandardMaterial color="#121018" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, STAGE_H - 0.02, 0.01]} raycast={noRaycast}>
        <boxGeometry args={[STAGE_W, 0.04, 0.04]} />
        <meshBasicMaterial color={LED_EDGE} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.5, 1.8]}>
        <boxGeometry args={[STAGE_W + 4, 1, 0.12]} />
        <meshStandardMaterial color="#1c1a22" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.02, 1.8]} raycast={noRaycast}>
        <boxGeometry args={[STAGE_W + 4, 0.03, 0.14]} />
        <meshBasicMaterial color={LED_EDGE} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Truss() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2a30", roughness: 0.4, metalness: 0.8 }), []);
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} material={mat} position={[s * (STAGE_W / 2 + 0.6), 6, -STAGE_D / 2]}>
          <boxGeometry args={[0.5, 12, 0.5]} />
        </mesh>
      ))}
      <mesh material={mat} position={[0, 11.8, -STAGE_D / 2]}>
        <boxGeometry args={[STAGE_W + 1.7, 0.5, 0.5]} />
      </mesh>
      <mesh material={mat} position={[0, 11.8, -0.4]}>
        <boxGeometry args={[STAGE_W + 1.7, 0.4, 0.4]} />
      </mesh>
    </group>
  );
}

function Beams() {
  const refs = useRef([]);
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(2.2, 15, 24, 1, true);
    g.translate(0, -7.5, 0);
    return g;
  }, []);
  const beams = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    x: -7 + i * 2,
    color: new THREE.Color(BEAM_COLORS[i % BEAM_COLORS.length]),
    phase: i * 0.7,
  })), []);

  useFrame(({ clock }) => {
    const tt = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const b = beams[i];
      m.rotation.x = -0.55 + Math.sin(tt * 0.6 + b.phase) * 0.25;
      m.rotation.z = Math.sin(tt * 0.45 + b.phase * 1.3) * 0.45;
    });
  });

  return beams.map((b, i) => (
    <group key={i} position={[b.x, 11.5, -0.4]}>
      <mesh ref={(el) => { refs.current[i] = el; }} geometry={geo} raycast={noRaycast}>
        <meshBasicMaterial
          color={b.color}
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh raycast={noRaycast}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshBasicMaterial color={b.color.clone().multiplyScalar(4)} toneMapped={false} />
      </mesh>
    </group>
  ));
}

function ArenaShell({ radius }) {
  const lights = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 600; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      pts.push(Math.cos(a) * r, 21.5, CENTER.z + Math.sin(a) * r);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [radius]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, CENTER.z]} receiveShadow>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color="#0b0a10" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 11, CENTER.z]}>
        <cylinderGeometry args={[radius, radius, 22, 64, 1, true]} />
        <meshStandardMaterial color="#07060c" roughness={1} side={THREE.BackSide} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 22, CENTER.z]}>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color="#050409" roughness={1} />
      </mesh>
      <points geometry={lights} raycast={noRaycast}>
        <pointsMaterial color={new THREE.Color(1.4, 1.2, 2)} size={0.08} transparent opacity={0.6} sizeAttenuation toneMapped={false} />
      </points>
    </group>
  );
}

export function ConcertEnvironment({ layout, mode }) {
  const dim = mode === "seat" ? 0.6 : 1;
  return (
    <>
      <color attach="background" args={["#05030a"]} />
      <fogExp2 attach="fog" args={["#0a0614", 0.012]} />
      <hemisphereLight args={["#6a5aa0", "#050308", 0.35 * dim]} />
      <ambientLight intensity={0.12} color="#8f7cc8" />
      <AimedSpot position={[-6, 11.5, 2]} angle={0.55} penumbra={0.6} intensity={120} distance={35} decay={1.5} color="#ff3fa4" target={SPOT_L} />
      <AimedSpot position={[6, 11.5, 2]} angle={0.55} penumbra={0.6} intensity={120} distance={35} decay={1.5} color="#3fd0ff" target={SPOT_R} />
      <pointLight position={[0, 8, 6]} intensity={40 * dim} distance={30} decay={1.6} color="#a96bff" />
      <pointLight position={[0, 5, 4.5]} intensity={35 * dim} distance={14} decay={1.6} color="#ffd0a0" />
      <pointLight position={[0, 9, 20]} intensity={60 * dim} distance={34} decay={1.6} color="#ffb070" />
      <ArenaShell radius={layout.arenaR} />
      <StageBlock />
      <LedWall />
      <Truss />
      <Beams />
      <Tiers tiers={layout.tiers} />
    </>
  );
}

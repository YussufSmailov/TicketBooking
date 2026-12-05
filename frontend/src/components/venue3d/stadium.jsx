import { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AimedSpot, BULB, canvasTexture, noRaycast } from "./common";

const PITCH_L = 44;
const PITCH_W = 28;
const TRACK = 4;
const ROW_D = 0.85;
const ROW_RISE = 0.5;
const SPACING = 0.62;
const STAND_ROWS = 14;
const VIP_GAP = 3 * 0.9 + 0.8;

// side: n = unit normal pointing from pitch to the stand, a = axis along the stand
const SIDES = {
  North: { n: [0, -1], a: [1, 0], dist: PITCH_W / 2 + TRACK, len: PITCH_L + 6, rot: Math.PI },
  South: { n: [0, 1], a: [1, 0], dist: PITCH_W / 2 + TRACK, len: PITCH_L + 6, rot: 0 },
  East: { n: [1, 0], a: [0, 1], dist: PITCH_L / 2 + TRACK, len: PITCH_W + 6, rot: Math.PI / 2 },
  West: { n: [-1, 0], a: [0, 1], dist: PITCH_L / 2 + TRACK, len: PITCH_W + 6, rot: -Math.PI / 2 },
};

function place(side, depth, along, y) {
  const s = SIDES[side];
  return [s.n[0] * depth + s.a[0] * along, y, s.n[1] * depth + s.a[1] * along];
}

function sideStart(side) {
  return SIDES[side].dist + (side === "West" ? VIP_GAP : 0);
}

function rowY(side, ri) {
  return 0.6 + (side === "West" ? 3 * 0.4 + 0.6 : 0) + ri * ROW_RISE;
}

export function stadiumLayout(seats) {
  const zones = new Map();
  seats.forEach((s) => {
    const key = SIDES[s.zone] || s.zone === "VIP" ? s.zone : "North";
    if (!zones.has(key)) zones.set(key, new Map());
    const rows = zones.get(key);
    if (!rows.has(s.row)) rows.set(s.row, []);
    rows.get(s.row).push(s);
  });

  const allSeats = [];
  const bookedSpans = {};

  zones.forEach((rowsMap, zone) => {
    const rows = [...rowsMap.entries()].sort((a, b) => a[0] - b[0]).map(([, l]) => l.sort((a, b) => a.number - b.number));
    if (zone === "VIP") {
      rows.forEach((list, ri) => {
        list.forEach((s, i) => {
          const along = (i - (list.length - 1) / 2) * 0.7;
          allSeats.push({ ...s, _kind: "chair", _rot: SIDES.West.rot, _pos: place("West", SIDES.West.dist + 0.6 + ri * 0.9, along, 0.3 + ri * 0.4) });
        });
      });
      return;
    }
    bookedSpans[zone] = rows.map((list) => ((list.length - 1) / 2) * SPACING + SPACING / 2);
    rows.forEach((list, ri) => {
      list.forEach((s, i) => {
        const along = (i - (list.length - 1) / 2) * SPACING;
        allSeats.push({ ...s, _kind: "bucket", _rot: SIDES[zone].rot, _pos: place(zone, sideStart(zone) + ri * ROW_D, along, rowY(zone, ri)) });
      });
    });
  });

  const outer = PITCH_L / 2 + TRACK + VIP_GAP + STAND_ROWS * ROW_D;
  const overviewPos = new THREE.Vector3(0, 30, PITCH_W / 2 + TRACK + STAND_ROWS * ROW_D + 16);
  const overviewTarget = new THREE.Vector3(0, 0, 0);

  return {
    allSeats,
    bookedSpans,
    palette: { available: "#2f6fd6" },
    focus: new THREE.Vector3(0, 0.5, 0),
    eyeHeight: 1.15,
    bounds: new THREE.Box3(new THREE.Vector3(-outer - 12, 1, -outer - 12), new THREE.Vector3(outer + 12, 55, outer + 12)),
    intro: { pos: new THREE.Vector3(42, 14, 40), target: new THREE.Vector3(0, 0, 0) },
    overview: { pos: overviewPos, target: overviewTarget },
    limits: {
      minDistance: 10,
      maxDistance: overviewPos.distanceTo(overviewTarget) * 1.3,
      polar: [0.12 * Math.PI, 0.45 * Math.PI],
      azimuth: [-Infinity, Infinity],
    },
    walk: null,
    map: { kind: "pitch", length: PITCH_L, width: PITCH_W },
  };
}

function makePitchTexture() {
  const W = 1100;
  const H = 700;
  const tex = canvasTexture(W, H, (ctx) => {
    const k = W / PITCH_L;
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? "#2f7d43" : "#2a7340";
      ctx.fillRect((i * W) / 14, 0, W / 14 + 1, H);
    }
    ctx.strokeStyle = "rgba(240,248,240,0.9)";
    ctx.lineWidth = 4;
    const m = 8;
    ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
    ctx.beginPath();
    ctx.moveTo(W / 2, m);
    ctx.lineTo(W / 2, H - m);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 4.5 * k, 0, Math.PI * 2);
    ctx.stroke();
    const boxW = 8 * k;
    const boxH = 20 * k;
    const smallW = 3 * k;
    const smallH = 9 * k;
    [[m, 1], [W - m, -1]].forEach(([x, dir]) => {
      ctx.strokeRect(dir > 0 ? x : x - boxW, H / 2 - boxH / 2, boxW, boxH);
      ctx.strokeRect(dir > 0 ? x : x - smallW, H / 2 - smallH / 2, smallW, smallH);
      ctx.beginPath();
      ctx.arc(x + dir * 6 * k, H / 2, 4.5 * k, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9);
      ctx.stroke();
    });
    ctx.fillStyle = "rgba(240,248,240,0.9)";
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  tex.anisotropy = 8;
  return tex;
}

function Pitch() {
  const tex = useMemo(makePitchTexture, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[PITCH_L + 2 * TRACK + 4, PITCH_W + 2 * TRACK + 4]} />
        <meshStandardMaterial color="#1d4a2b" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PITCH_L, PITCH_W]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (PITCH_L / 2), 0, 0]}>
          {[-1, 1].map((p) => (
            <mesh key={p} position={[0, 1.2, p * 3.6]}>
              <boxGeometry args={[0.12, 2.4, 0.12]} />
              <meshStandardMaterial color="#f4f4f4" roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 2.4, 0]}>
            <boxGeometry args={[0.12, 0.12, 7.32]} />
            <meshStandardMaterial color="#f4f4f4" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function standTiers() {
  const tiers = [];
  Object.keys(SIDES).forEach((side) => {
    const s = SIDES[side];
    for (let ri = 0; ri < STAND_ROWS; ri++) {
      const depth = sideStart(side) + ri * ROW_D;
      const y = rowY(side, ri);
      const c = place(side, depth, 0, y / 2);
      const alongX = s.a[0] !== 0;
      tiers.push({ pos: c, size: alongX ? [s.len, y, ROW_D] : [ROW_D, y, s.len] });
    }
  });
  for (let ri = 0; ri < 3; ri++) {
    const y = 0.3 + ri * 0.4;
    tiers.push({ pos: place("West", SIDES.West.dist + 0.6 + ri * 0.9, 0, y / 2), size: [0.9, y, 8.5] });
  }
  return tiers;
}

function Stands() {
  const tiers = useMemo(standTiers, []);
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    tiers.forEach((t, i) => {
      m.compose(new THREE.Vector3(...t.pos), new THREE.Quaternion(), new THREE.Vector3(...t.size));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [tiers]);
  return (
    <instancedMesh ref={ref} args={[null, null, tiers.length]} raycast={noRaycast}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#1a1a22" roughness={0.9} />
    </instancedMesh>
  );
}

function crowdData(bookedSpans) {
  const seats = [];
  const people = [];
  const palette = ["#1e3a6e", "#22305a", "#2b2f45", "#1b2a52"];
  const jackets = ["#c8102e", "#f1c40f", "#ecf0f1", "#2c3e50", "#16a085", "#2980b9", "#8e44ad"];
  Object.keys(SIDES).forEach((side) => {
    const s = SIDES[side];
    const half = s.len / 2 - 0.5;
    const spans = bookedSpans[side] || [];
    for (let ri = 0; ri < STAND_ROWS; ri++) {
      const depth = sideStart(side) + ri * ROW_D;
      const y = rowY(side, ri);
      for (let along = -half; along <= half; along += SPACING) {
        if (ri < spans.length && Math.abs(along) < spans[ri] + 0.2) continue;
        const pos = place(side, depth, along, y);
        seats.push({ pos, rot: s.rot, color: palette[(ri + Math.round(along)) & 3] });
        if (Math.random() < 0.55) people.push({ pos, rot: s.rot, color: jackets[Math.floor(Math.random() * jackets.length)] });
      }
    }
  });
  return { seats, people };
}

function Crowd({ bookedSpans }) {
  const data = useMemo(() => crowdData(bookedSpans), [bookedSpans]);
  const seatRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    const up = new THREE.Vector3(0, 1, 0);
    const c = new THREE.Color();
    data.seats.forEach((s, i) => {
      q.setFromAxisAngle(up, s.rot);
      m.compose(new THREE.Vector3(s.pos[0], s.pos[1] + 0.42, s.pos[2]), q, one);
      seatRef.current.setMatrixAt(i, m);
      seatRef.current.setColorAt(i, c.set(s.color));
    });
    data.people.forEach((p, i) => {
      q.setFromAxisAngle(up, p.rot);
      m.compose(new THREE.Vector3(p.pos[0], p.pos[1] + 0.82, p.pos[2]), q, one);
      bodyRef.current.setMatrixAt(i, m);
      bodyRef.current.setColorAt(i, c.set(p.color));
      m.compose(new THREE.Vector3(p.pos[0], p.pos[1] + 1.28, p.pos[2]), q, one);
      headRef.current.setMatrixAt(i, m);
    });
    [seatRef, bodyRef, headRef].forEach((r) => {
      r.current.instanceMatrix.needsUpdate = true;
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
    });
  }, [data]);

  return (
    <group>
      <instancedMesh ref={seatRef} args={[null, null, data.seats.length]} raycast={noRaycast}>
        <boxGeometry args={[0.46, 0.5, 0.42]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={bodyRef} args={[null, null, data.people.length]} raycast={noRaycast}>
        <capsuleGeometry args={[0.18, 0.42, 4, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[null, null, data.people.length]} raycast={noRaycast}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#c99a7a" roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

const TOWERS = [
  [-(PITCH_L / 2 + 12), -(PITCH_W / 2 + 12)],
  [PITCH_L / 2 + 12, -(PITCH_W / 2 + 12)],
  [-(PITCH_L / 2 + 12), PITCH_W / 2 + 12],
  [PITCH_L / 2 + 12, PITCH_W / 2 + 12],
];
const ORIGIN = [0, 0, 0];

function Floodlights() {
  return TOWERS.map(([x, z]) => {
    const yaw = Math.atan2(-x, -z);
    return (
      <group key={`${x}${z}`}>
        <mesh position={[x, 13, z]}>
          <cylinderGeometry args={[0.35, 0.6, 26, 12]} />
          <meshStandardMaterial color="#3a3d45" roughness={0.5} metalness={0.6} />
        </mesh>
        <group position={[x, 26.5, z]} rotation={[0, yaw, 0]}>
          <mesh rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[5, 2.6, 0.4]} />
            <meshStandardMaterial color="#22252b" roughness={0.6} />
          </mesh>
          <mesh rotation={[-0.45, 0, 0]} position={[0, 0, 0.22]} raycast={noRaycast}>
            <planeGeometry args={[4.6, 2.2]} />
            <meshBasicMaterial color={BULB} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <AimedSpot position={[x, 26, z]} target={ORIGIN} angle={0.62} penumbra={0.55} intensity={900} distance={120} decay={1.4} color="#eaf1ff" />
      </group>
    );
  });
}

function Sky() {
  const tex = useMemo(() => canvasTexture(16, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#020309");
    g.addColorStop(0.55, "#0a1030");
    g.addColorStop(0.8, "#2a1a48");
    g.addColorStop(1, "#05060c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }), []);
  const stars = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 900; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 180;
      pts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh raycast={noRaycast}>
        <sphereGeometry args={[200, 32, 16]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} fog={false} />
      </mesh>
      <points geometry={stars} raycast={noRaycast}>
        <pointsMaterial color={new THREE.Color(1.6, 1.6, 2)} size={0.6} transparent opacity={0.7} sizeAttenuation toneMapped={false} />
      </points>
    </group>
  );
}

export function StadiumEnvironment({ layout }) {
  return (
    <>
      <color attach="background" args={["#03040a"]} />
      <hemisphereLight args={["#b8c8ff", "#0a140c", 0.55]} />
      <ambientLight intensity={0.15} color="#9fb2ff" />
      <Sky />
      <Pitch />
      <Stands />
      <Crowd bookedSpans={layout.bookedSpans} />
      <Floodlights />
    </>
  );
}

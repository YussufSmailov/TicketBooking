import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import CameraControlsImpl from "camera-controls";
import * as THREE from "three";
import { formatPrice } from "../../format";

export const RING = new THREE.Color(2.4, 1.7, 0.5);
export const BULB = new THREE.Color(6, 6, 7);

export const BASE_COLORS = {
  hover: "#ff9a6a",
  selected: "#f5c451",
  taken: "#2a2a31",
  frame: "#1b1a1f",
};

const SEAT_GEO = {
  cushion: new RoundedBoxGeometry(0.5, 0.13, 0.48, 3, 0.05),
  back: new RoundedBoxGeometry(0.5, 0.7, 0.13, 3, 0.05),
  arm: new RoundedBoxGeometry(0.07, 0.06, 0.5, 2, 0.025),
  post: new THREE.BoxGeometry(0.05, 0.32, 0.08),
  plinth: new THREE.BoxGeometry(0.44, 0.34, 0.3),
  ring: new THREE.RingGeometry(0.4, 0.55, 40),
  pad: new THREE.CylinderGeometry(0.26, 0.28, 0.06, 28),
  bucket: new RoundedBoxGeometry(0.46, 0.08, 0.42, 3, 0.03),
  bucketBack: new RoundedBoxGeometry(0.46, 0.42, 0.06, 3, 0.03),
};
const FRAME_MAT = new THREE.MeshStandardMaterial({ color: BASE_COLORS.frame, roughness: 0.45, metalness: 0.35 });
export const noRaycast = () => null;

export function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function wavyPlane(w, h, waves, amp) {
  const g = new THREE.PlaneGeometry(w, h, Math.max(8, Math.round(waves * 8)), 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sin((x / w) * waves * Math.PI * 2) * amp);
  }
  g.computeVertexNormals();
  return g;
}

function SelectedRing() {
  return (
    <mesh geometry={SEAT_GEO.ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} raycast={noRaycast}>
      <meshBasicMaterial color={RING} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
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
      {selected && <SelectedRing />}
    </group>
  );
}

function BucketSeat({ color, selected }) {
  return (
    <group>
      <mesh geometry={SEAT_GEO.bucket} position={[0, 0.42, 0]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh geometry={SEAT_GEO.bucketBack} position={[0, 0.64, 0.2]} rotation={[0.18, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh geometry={SEAT_GEO.post} material={FRAME_MAT} position={[0, 0.2, 0.05]} />
      {selected && <SelectedRing />}
    </group>
  );
}

function StandingSpot({ color, selected, hovered }) {
  const glow = useMemo(() => {
    const c = new THREE.Color(color);
    return c.multiplyScalar(selected || hovered ? 2.2 : 1.3);
  }, [color, selected, hovered]);
  return (
    <group>
      <mesh geometry={SEAT_GEO.pad} position={[0, 0.03, 0]}>
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
      {selected && <SelectedRing />}
    </group>
  );
}

const SEAT_KINDS = { chair: SeatChair, bucket: BucketSeat, stand: StandingSpot };

export function Seat({ seat, selected, taken, palette, onToggle, onView, onHover, onOut }) {
  const [hov, setHov] = useState(false);
  const color = selected ? BASE_COLORS.selected : taken ? BASE_COLORS.taken : hov ? BASE_COLORS.hover : palette.available;
  const Kind = SEAT_KINDS[seat._kind] || SeatChair;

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
    <group
      position={seat._pos}
      rotation={[0, seat._rot || 0, 0]}
      onPointerOver={over}
      onPointerOut={out}
      onClick={click}
      onDoubleClick={dbl}
    >
      <Kind color={color} selected={selected} hovered={hov && !taken} />
    </group>
  );
}

export function Tooltip({ seat }) {
  const texture = useMemo(() => {
    if (!seat) return null;
    return canvasTexture(512, 80, (ctx) => {
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.beginPath();
      ctx.roundRect(4, 4, 504, 72, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 28px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${seat.label}  ·  ${formatPrice(seat.price)}`, 256, 40);
    });
  }, [seat]);

  if (!seat) return null;
  const [x, y, z] = seat._pos;
  return (
    <sprite position={[x, y + 1.5, z]} scale={[2.8, 0.44, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

const { ACTION } = CameraControlsImpl;

function applyLimits(c, limits) {
  c.minDistance = limits.minDistance;
  c.maxDistance = limits.maxDistance;
  c.minPolarAngle = limits.polar[0];
  c.maxPolarAngle = limits.polar[1];
  c.minAzimuthAngle = limits.azimuth[0];
  c.maxAzimuthAngle = limits.azimuth[1];
  c.mouseButtons.wheel = ACTION.DOLLY;
  c.touches.two = ACTION.TOUCH_DOLLY;
}

function freeLimits(c) {
  c.minDistance = 0.1;
  c.maxDistance = Infinity;
  c.minPolarAngle = 0.05 * Math.PI;
  c.maxPolarAngle = 0.75 * Math.PI;
  c.minAzimuthAngle = -Infinity;
  c.maxAzimuthAngle = Infinity;
}

export function CameraRig({ layout, viewSeat, resetKey, intro }) {
  const cc = useRef();
  const camera = useThree((s) => s.camera);
  const token = useRef(0);
  const { overview, focus, bounds, limits, eyeHeight } = layout;

  useEffect(() => {
    const c = cc.current;
    if (!c) return;
    c.setBoundary(bounds);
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
      c.setLookAt(...layout.intro.pos.toArray(), ...layout.intro.target.toArray(), false);
    } else {
      const p = camera.position;
      const d = new THREE.Vector3();
      camera.getWorldDirection(d);
      c.setLookAt(p.x, p.y, p.z, p.x + d.x * 2, p.y + d.y * 2, p.z + d.z * 2, false);
    }
  }, [layout]);

  useEffect(() => {
    const c = cc.current;
    if (!c) return;
    const my = ++token.current;
    freeLimits(c);

    if (!viewSeat) {
      c.setLookAt(...overview.pos.toArray(), ...overview.target.toArray(), true)
        .then(() => { if (my === token.current) applyLimits(c, limits); });
      return;
    }

    const [x, y, z] = viewSeat._pos;
    const height = viewSeat._kind === "stand" ? 1.65 : eyeHeight;
    const eye = new THREE.Vector3(x, y + height, z);
    const dir = focus.clone().sub(eye).normalize();
    const flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
    eye.addScaledVector(flat, 0.05);
    const look = eye.clone().addScaledVector(dir, 0.3);
    const approach = eye.clone().addScaledVector(flat, -0.9).add(new THREE.Vector3(0, 1.8, 0));
    c.mouseButtons.wheel = ACTION.NONE;
    c.touches.two = ACTION.NONE;

    c.setLookAt(...approach.toArray(), ...focus.toArray(), true)
      .then(() => {
        if (my !== token.current) return null;
        return c.setLookAt(...eye.toArray(), ...look.toArray(), true);
      })
      .then(() => {
        if (my !== token.current) return;
        const cur = c.azimuthAngle;
        const offset = cur - Math.atan2(-dir.x, -dir.z);
        const base = cur - Math.atan2(Math.sin(offset), Math.cos(offset));
        c.minDistance = 0.3;
        c.maxDistance = 0.3;
        c.minPolarAngle = 0.25 * Math.PI;
        c.maxPolarAngle = 0.65 * Math.PI;
        c.minAzimuthAngle = base - 0.45 * Math.PI;
        c.maxAzimuthAngle = base + 0.45 * Math.PI;
      });
  }, [viewSeat, resetKey, overview, focus, limits, eyeHeight]);

  return <CameraControls ref={cc} makeDefault />;
}

const WALK_EYE = 1.6;
const PLAYER_R = 0.17;
const WALK_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"];

export function WalkController({ walk, joyRef }) {
  const { blocks, bounds, start, floorY } = walk;
  const { camera, gl } = useThree();
  const keys = useRef({});
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const pos = useRef(new THREE.Vector3(start.x, 0, start.z));
  const eyeY = useRef(camera.position.y);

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

export function AimedSpot({ target, ...props }) {
  const light = useRef();
  const aim = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    aim.position.set(...target);
    aim.updateMatrixWorld();
    if (light.current) light.current.target = aim;
  }, [aim, target]);
  return (
    <>
      <spotLight ref={light} {...props} />
      <primitive object={aim} />
    </>
  );
}

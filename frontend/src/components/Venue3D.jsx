import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { isFree } from "../seats";
import { formatPrice } from "../format";
import { t } from "../i18n";
import SeatLegend from "./SeatLegend";
import { Seat, Tooltip, CameraRig, WalkController } from "./venue3d/common";
import { cinemaLayout, CinemaEnvironment } from "./venue3d/cinema";
import { concertLayout, ConcertEnvironment } from "./venue3d/concert";
import { stadiumLayout, StadiumEnvironment } from "./venue3d/stadium";

const VENUES = {
  cinema: { layout: cinemaLayout, Environment: CinemaEnvironment, far: 90 },
  concert: { layout: concertLayout, Environment: ConcertEnvironment, far: 160 },
  sport: { layout: stadiumLayout, Environment: StadiumEnvironment, far: 400 },
};

function Scene({ venue, layout, selectedSeats, seats, onToggle, viewSeatId, onViewSeat, resetKey, walking, joyRef }) {
  const everWalked = useRef(false);
  if (walking) everWalked.current = true;
  const [hovered, setHovered] = useState(null);
  const selIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);
  const { Environment } = VENUES[venue];

  const toggle = useCallback((seat) => {
    onToggle(seats.find((s) => s.id === seat.id) || seat);
  }, [onToggle, seats]);

  const viewSeat = useMemo(
    () => layout.allSeats.find((s) => s.id === viewSeatId) || null,
    [layout, viewSeatId],
  );

  const hover = useCallback((s) => setHovered(s), []);
  const unhover = useCallback(() => setHovered(null), []);
  const mode = viewSeat ? "seat" : walking ? "walk" : "overview";

  return (
    <>
      <Environment layout={layout} mode={mode} />

      {layout.allSeats.map((seat) => (
        <Seat
          key={seat.id}
          seat={seat}
          selected={selIds.has(seat.id)}
          taken={!isFree(seat) && !selIds.has(seat.id)}
          palette={layout.palette}
          onToggle={toggle}
          onView={onViewSeat}
          onHover={hover}
          onOut={unhover}
        />
      ))}

      {!viewSeat && <Tooltip seat={hovered} />}
      {walking && layout.walk ? (
        <WalkController walk={layout.walk} joyRef={joyRef} />
      ) : (
        <CameraRig layout={layout} viewSeat={viewSeat} resetKey={resetKey} intro={!everWalked.current} />
      )}

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.85} luminanceSmoothing={0.25} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.28} darkness={0.65} />
      </EffectComposer>
    </>
  );
}

const MAP_W = 220;

function MapDecor({ map, project, k }) {
  if (map.kind === "screen") {
    const a = project(-map.width / 2, -0.6);
    const b = project(map.width / 2, -0.6);
    return <path d={`M ${a.x} ${a.y + 3} Q ${(a.x + b.x) / 2} ${a.y - 3} ${b.x} ${b.y + 3}`} fill="none" stroke="#c79ab8" strokeWidth="2.5" strokeLinecap="round" />;
  }
  if (map.kind === "stage") {
    const a = project(-map.width / 2, map.z0);
    return <rect x={a.x} y={a.y} width={map.width * k} height={(map.z1 - map.z0) * k} rx="3" fill="#2a1a40" stroke="#c9a2ff" strokeWidth="1.2" />;
  }
  const a = project(-map.length / 2, -map.width / 2);
  return (
    <g>
      <rect x={a.x} y={a.y} width={map.length * k} height={map.width * k} rx="2" fill="#1f5a33" stroke="#cfe3d4" strokeWidth="1" />
      <line x1={a.x + (map.length * k) / 2} y1={a.y} x2={a.x + (map.length * k) / 2} y2={a.y + map.width * k} stroke="#cfe3d4" strokeWidth="1" />
    </g>
  );
}

function MiniMap({ layout, selectedIds, viewSeatId, onPick }) {
  const view = useMemo(() => {
    const xs = layout.allSeats.map((s) => s._pos[0]);
    const zs = layout.allSeats.map((s) => s._pos[2]);
    const m = layout.map;
    const extraX = m.kind === "pitch" ? [-m.length / 2, m.length / 2] : [-(m.width || 0) / 2, (m.width || 0) / 2];
    const extraZ = m.kind === "pitch" ? [-m.width / 2, m.width / 2] : m.kind === "stage" ? [m.z0, m.z1] : [-1];
    const minX = Math.min(...xs, ...extraX) - 0.8;
    const maxX = Math.max(...xs, ...extraX) + 0.8;
    const minZ = Math.min(...zs, ...extraZ) - 0.8;
    const maxZ = Math.max(...zs, ...extraZ) + 0.8;
    const k = MAP_W / (maxX - minX);
    const dot = Math.max(3, Math.min(8, k * 0.55));
    return { minX, minZ, k, dot, h: (maxZ - minZ) * k };
  }, [layout]);

  const project = (x, z) => ({ x: (x - view.minX) * view.k, y: (z - view.minZ) * view.k });

  return (
    <svg className="cinema-3d-minimap-svg" viewBox={`-4 -4 ${MAP_W + 8} ${view.h + 8}`} role="img" aria-label={t("Hall mini map")}>
      <MapDecor map={layout.map} project={project} k={view.k} />
      {layout.allSeats.map((seat) => {
        const p = project(seat._pos[0], seat._pos[2]);
        const selected = selectedIds.has(seat.id);
        const free = isFree(seat);
        const fill = selected ? "#f5c451" : free ? layout.palette.available : "#3a3450";
        const half = view.dot / 2;
        return (
          <g key={seat.id}>
            <rect
              x={p.x - half}
              y={p.y - half}
              width={view.dot}
              height={view.dot}
              rx={seat._kind === "stand" ? half : 1.2}
              fill={fill}
              style={{ cursor: free || selected ? "pointer" : "default" }}
              onClick={() => onPick(seat)}
            >
              <title>{`${seat.label} · ${formatPrice(seat.price)}`}</title>
            </rect>
            {seat.id === viewSeatId && (
              <rect x={p.x - half - 1.5} y={p.y - half - 1.5} width={view.dot + 3} height={view.dot + 3} rx="2" fill="none" stroke="#fff" strokeWidth="1.2" pointerEvents="none" />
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

function Venue3D({ venue = "cinema", seats, selectedSeats, onToggle }) {
  const layout = useMemo(() => VENUES[venue].layout(seats), [venue, seats]);
  const canWalk = Boolean(layout.walk);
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
            {canWalk && !viewSeat && !walking && (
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
            <MiniMap layout={layout} selectedIds={selectedIds} viewSeatId={viewSeatId} onPick={pickFromMap} />
          )}
        </div>
        <Canvas
          dpr={[1, 1.6]}
          gl={{
            preserveDrawingBuffer: true,
            antialias: false,
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: [0, 10, 18], fov: 55, near: 0.05, far: VENUES[venue].far }}
        >
          <Scene
            venue={venue}
            layout={layout}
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

export default Venue3D;

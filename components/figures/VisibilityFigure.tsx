"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { useSvgDrag } from "./useSvgDrag";
import { clamp, round, type Pt } from "@/lib/geometry";

/*
 * Lesson 18 — 2D visibility. Inspired by Amit Patel's tr("2D Visibility", "Visibilité 2D") (redblobgames.com/articles/visibility).
 *
 *   1  a room and some walls (segments)            4  each ray stops at the first wall it meets
 *   2  a light you can drag                         5  rays just either side of each corner → polygon
 *   3  a ray towards every wall endpoint            6  light falloff, keyboard (final)
 */
export const VISIBILITY_STEPS = 6;

const VIEW = { x: 0, y: 0, width: 480, height: 240 };
const ROOM = { x0: 24, y0: 24, x1: 456, y1: 216 };
type Seg = [Pt, Pt];

const box = (x: number, y: number, w: number, h: number): Seg[] => {
  const a = { x, y }, b = { x: x + w, y }, c = { x: x + w, y: y + h }, d = { x, y: y + h };
  return [[a, b], [b, c], [c, d], [d, a]];
};
const WALLS: Seg[] = [
  ...box(96, 60, 56, 36),
  ...box(304, 140, 52, 44),
  ...box(380, 56, 32, 32),
  [{ x: 220, y: 44 }, { x: 258, y: 108 }],
  [{ x: 176, y: 172 }, { x: 252, y: 160 }],
];
const BORDER: Seg[] = box(ROOM.x0, ROOM.y0, ROOM.x1 - ROOM.x0, ROOM.y1 - ROOM.y0);
const ALL = [...WALLS, ...BORDER];

/** Every distinct endpoint — the only places where what you can see changes. */
const CORNERS: Pt[] = (() => {
  const seen = new Map<string, Pt>();
  for (const [a, b] of ALL) for (const p of [a, b]) seen.set(`${p.x},${p.y}`, p);
  return [...seen.values()];
})();

const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;

/**
 * Ray from `o` in direction `d` against segment a–b. Solve o + t·d = a + u·(b − a):
 * t is how far along the ray, u ∈ [0, 1] where on the segment. Returns t, or null if they miss.
 */
function hit(o: Pt, d: Pt, [a, b]: Seg): number | null {
  const e = { x: b.x - a.x, y: b.y - a.y };
  const den = cross(d, e);
  if (Math.abs(den) < 1e-9) return null; // parallel
  const ao = { x: a.x - o.x, y: a.y - o.y };
  const t = cross(ao, e) / den;
  const u = cross(ao, d) / den;
  return t > 1e-9 && u >= 0 && u <= 1 ? t : null;
}

/** Cast a ray at `angle`: the nearest wall hit wins. */
function cast(o: Pt, angle: number): Pt {
  const d = { x: Math.cos(angle), y: Math.sin(angle) };
  let best = Infinity;
  for (const seg of ALL) {
    const t = hit(o, d, seg);
    if (t !== null && t < best) best = t;
  }
  return { x: o.x + d.x * best, y: o.y + d.y * best };
}

/** The visible area: rays at every corner and a hair either side, sorted by angle. */
function visibility(o: Pt, eps: number) {
  const rays: { angle: number; p: Pt }[] = [];
  for (const c of CORNERS) {
    const a = Math.atan2(c.y - o.y, c.x - o.x);
    for (const da of eps ? [-eps, 0, eps] : [0]) rays.push({ angle: a + da, p: cast(o, a + da) });
  }
  return rays.sort((r1, r2) => r1.angle - r2.angle);
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Walls are segments",
  2: "Step 2 · A light to drag",
  3: "Step 3 · Look at every corner",
  4: "Step 4 · Stop at the first wall",
  5: "Step 5 · Sweep, sort, fill",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Les murs sont des segments",
  2: "Étape 2 · Une lumière à déplacer",
  3: "Étape 3 · Viser chaque coin",
  4: "Étape 4 · S'arrêter au premier mur",
  5: "Étape 5 · Balayer, trier, remplir",
};

export default function VisibilityFigure({ step = VISIBILITY_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= VISIBILITY_STEPS;
  const svgRef = useRef<SVGSVGElement>(null);
  const gradId = `light-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [light, setLight] = useState<Pt>({ x: 196, y: 128 });
  const place = (p: Pt) => setLight({ x: clamp(p.x, ROOM.x0 + 4, ROOM.x1 - 4), y: clamp(p.y, ROOM.y0 + 4, ROOM.y1 - 4) });
  const drag = useSvgDrag(svgRef, place);

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!d) return;
    e.preventDefault();
    setLight((l) => ({ x: clamp(l.x + d[0], ROOM.x0 + 4, ROOM.x1 - 4), y: clamp(l.y + d[1], ROOM.y0 + 4, ROOM.y1 - 4) }));
  };

  const rays = step >= 3 ? visibility(light, step >= 5 ? 1e-4 : 0) : [];
  const polygon = step >= 5 ? rays.map((r, i) => `${i ? "L" : "M"}${round(r.p.x, 2)} ${round(r.p.y, 2)}`).join("") + "Z" : "";

  return (
    <Figure
      title={final ? tr("2D Visibility", "Visibilité 2D") : TITLES[step]}
      label={final ? tr("A room with walls and a draggable light; the lit area is the polygon found by casting rays at every wall corner and keeping the nearest hit.", "Une pièce avec des murs et une lumière déplaçable ; la zone éclairée est le polygone obtenu en lançant des rayons vers chaque coin et en gardant l'impact le plus proche.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg ref={svgRef} className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none">
          {!final && step <= 1 && <Grid {...VIEW} />}
          <defs>
            <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx={light.x} cy={light.y} r={300}>
              <stop offset="0" stopColor="var(--figure-accent)" stopOpacity={0.5} />
              <stop offset="1" stopColor="var(--figure-accent)" stopOpacity={0.04} />
            </radialGradient>
          </defs>

          {/* the lit area */}
          {polygon && (
            <path d={polygon} fill={final ? `url(#${gradId})` : "color-mix(in oklab, var(--figure-accent) 18%, transparent)"} />
          )}

          {/* rays: to the corner (step 3) or to the first hit (step 4–5) */}
          {step === 3 &&
            CORNERS.map((c, i) => <path key={i} className={s.control} d={`M${light.x} ${light.y}L${c.x} ${c.y}`} />)}
          {step >= 4 && !final &&
            rays.map((r, i) => <path key={i} className={s.control} d={`M${light.x} ${light.y}L${round(r.p.x, 2)} ${round(r.p.y, 2)}`} />)}
          {step >= 4 && !final && rays.map((r, i) => <circle key={`h${i}`} className={s.accentDot} cx={r.p.x} cy={r.p.y} r={1.8} />)}

          {/* walls on top */}
          {BORDER.map(([a, b], i) => <path key={`b${i}`} className={s.leader} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />)}
          {WALLS.map(([a, b], i) => (
            <path key={`w${i}`} className={s.line} style={{ strokeWidth: 2 }} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />
          ))}
          {step === 1 && CORNERS.map((c, i) => <circle key={`c${i}`} className={s.dot} cx={c.x} cy={c.y} r={2} />)}

          {/* the light */}
          {step >= 2 && (
            <g>
              <circle
                className={s.hit}
                cx={light.x}
                cy={light.y}
                r={16}
                tabIndex={final ? 0 : undefined}
                role={final ? "slider" : undefined}
                aria-label={final ? tr("Light position. Drag, or use the arrow keys.", "Position de la lumière. Faites glisser ou utilisez les flèches.") : undefined}
                aria-valuetext={final ? `x ${Math.round(light.x)}, y ${Math.round(light.y)}` : undefined}
                onKeyDown={final ? onKey : undefined}
                {...drag}
              />
              <circle className={s.handle} cx={light.x} cy={light.y} r={6} style={{ pointerEvents: "none", fill: "var(--figure-accent)" }} />
            </g>
          )}

          {step >= 3 && !final && (
            <text className={s.small} x={ROOM.x0} y={ROOM.y1 + 14}>
              {step === 3
                ? tr(`${CORNERS.length} corners → ${CORNERS.length} rays`, `${CORNERS.length} coins → ${CORNERS.length} rayons`)
                : step === 4
                  ? tr(`${rays.length} rays, each stopped at its nearest wall`, `${rays.length} rayons, chacun arrêté par le mur le plus proche`)
                  : tr(`${rays.length} rays (3 per corner), sorted by angle → one polygon`, `${rays.length} rayons (3 par coin), triés par angle → un polygone`)}
            </text>
          )}
        </svg>
      </div>
    </Figure>
  );
}

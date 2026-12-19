import { useId, type CSSProperties } from "react";
import s from "./hero.module.css";

/**
 * Hero drawing 02 · Structure: the idea gets measured.
 *
 * The gesture from drawing 01 stays as a faint ghost. Behind it a dashed grid draws in, line by
 * line; a dashed guide joins the three points the curve will be anchored to (A, P, Z, on grid
 * intersections), and a ring with its coordinates marks each one. Drawing 03 will put the clean
 * vector through exactly these points.
 *
 * Dashed lines can't be "drawn" with stroke-dashoffset (their dasharray is the dash pattern), so
 * they sit under a mask made of the same lines in solid white, and it is the mask that draws.
 * Same 12s cycle as drawing 01 (timing in hero.module.css, "02 · Structure").
 * The mask ids come from useId: two copies on one page (lesson 19 shows several) must not share
 * a mask, or the second copy would be revealed by the first copy's animation.
 */
const GRID = [40, 80, 120, 160, 200];
const POINTS = [
  { x: 40, y: 160, label: "40, 160", dx: 7, dy: 14 },
  { x: 120, y: 120, label: "120, 120", dx: 7, dy: -8 },
  { x: 200, y: 80, label: "200, 80", dx: -44, dy: -8 },
];
const GUIDE = "M40 160L120 120L200 80";
// the gesture from ThoughtSketch, pass 1
const GESTURE = "M44 170C60 152 68 120 96 113C126 106 121 147 147 141C173 135 181 97 199 73C202 69 205 66 208 64";

const lines = [
  ...GRID.map((x) => `M${x} 16V224`),
  ...GRID.map((y) => `M16 ${y}H224`),
];
const stagger = (i: number, step: number) => ({ animationDelay: `${i * step}s` }) as CSSProperties;

export default function StructureGrid() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reveal = `structure-reveal-${uid}`;
  const guide = `structure-guide-${uid}`;
  return (
    <svg className={s.drawing} viewBox="0 0 240 240" aria-hidden="true">
      <defs>
        <mask id={reveal} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
          {lines.map((d, i) => (
            <path key={d} className={s.revealLine} pathLength={1} d={d} style={stagger(i, 0.045)} />
          ))}
        </mask>
        {/* the guide has its own mask: under the grid's, it would show wherever it crosses a grid line */}
        <mask id={guide} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
          <path className={s.revealGuide} pathLength={1} d={GUIDE} />
        </mask>
      </defs>

      <path className={s.ghost} d={GESTURE} />

      <g>
        <g mask={`url(#${reveal})`}>
          {lines.map((d) => (
            <path key={d} className={s.gridLine} d={d} />
          ))}
        </g>
        <path className={s.guide} d={GUIDE} mask={`url(#${guide})`} />
        {POINTS.map((p, i) => (
          <g key={p.label}>
            <circle className={s.ring} cx={p.x} cy={p.y} r="3.5" style={stagger(i, 0.15)} />
            <text className={s.coord} x={p.x + p.dx} y={p.y + p.dy} style={stagger(i, 0.15)}>
              {p.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

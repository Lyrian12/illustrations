import type { CSSProperties } from "react";
import s from "./layers.module.css";

/**
 * Explanation step 2 · "the best explanations hide their process": a finished figure, taken apart.
 *
 * One sheet lies in isometric view, showing only the finished curve. Then it comes apart, like an
 * exploded technical drawing: four sheets lift away from each other along dashed corner guides,
 * and the process hidden under the finished figure becomes visible, layer by layer, from the bottom:
 *   1. the grid,
 *   2. the construction guides,
 *   3. the anchors and handles (pen-tool notation: small squares, thin lines, round knobs),
 *   4. the finished curve, the only layer the reader normally sees.
 * The sheets hold apart, then close again into the finished figure, on an endless loop; the figure
 * never leaves. Same line language as the mini city of step 1: one thin ink on paper.
 *
 * Each sheet is drawn flat on a 120 × 120 square and laid down by the isometric top-face matrix.
 * Under reduced motion the drawing rests exploded, which is the explanation.
 */

const SIZE = 120;
// the curve of the hero drawings, scaled onto the sheet: A → P → Z, smooth at P
const CURVE = "M20 70C26 46 44 40 60 50C76 60 91 45 100 30";
const ANCHORS = [
  [20, 70],
  [60, 50],
  [100, 30],
] as const;
const HANDLES = [
  [20, 70, 26, 46],
  [44, 40, 76, 60],
  [100, 30, 91, 45],
] as const;
// knobs: the free end of each handle
const KNOBS = [
  [26, 46],
  [44, 40],
  [76, 60],
  [91, 45],
] as const;

// apart, the sheets are 64 apart; together, they all lie at the middle sheet position
const GAP = 64;
const dy = (i: number) => (1.5 - i) * GAP; // i = 0 for the bottom sheet (the grid)

// the four corners of a sheet, on screen, from its top corner
const CORNERS = [
  [0, 0],
  [SIZE * 0.866, SIZE / 2],
  [0, SIZE],
  [-SIZE * 0.866, SIZE / 2],
] as const;

function Sheet({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <g transform="translate(220 105)">
      <g className={s.layer} style={{ "--dy": `${dy(i)}px`, "--i": i } as CSSProperties}>
        <g transform="matrix(.866 .5 -.866 .5 0 0)">
          <rect className={i === 3 ? `${s.sheet} ${s.top}` : s.sheet} width={SIZE} height={SIZE} />
          {children}
        </g>
      </g>
    </g>
  );
}

export default function ExplodedLayers() {
  const grid = [];
  for (let k = 15; k < SIZE; k += 15) grid.push(`M${k} 0V${SIZE}M0 ${k}H${SIZE}`);

  return (
    <svg className={s.drawing} viewBox="0 0 440 330" preserveAspectRatio="xMidYMid meet">
      {/* the corner guides of the exploded view, behind the sheets */}
      <g className={s.guides} transform="translate(220 105)">
        {CORNERS.map(([x, y]) => (
          <path key={`${x} ${y}`} d={`M${x} ${y + dy(3)}V${y + dy(0)}`} />
        ))}
      </g>

      <Sheet i={0}>
        <path className={s.grid} d={grid.join("")} />
      </Sheet>

      <Sheet i={1}>
        <path className={s.guide} d="M0 120L120 0M20 0V120M100 0V120M0 70H120M0 30H120" />
        <circle className={s.guide} cx="60" cy="50" r="28" />
      </Sheet>

      <Sheet i={2}>
        <path className={s.ghost} d={CURVE} />
        {HANDLES.map(([x1, y1, x2, y2]) => (
          <path key={`${x1}${y1}${x2}`} className={s.handle} d={`M${x1} ${y1}L${x2} ${y2}`} />
        ))}
        {KNOBS.map(([x, y]) => (
          <circle key={`${x}${y}`} className={s.knob} cx={x} cy={y} r="1.8" />
        ))}
        {ANCHORS.map(([x, y]) => (
          <rect key={`${x}${y}`} className={s.anchor} x={x - 2.5} y={y - 2.5} width="5" height="5" />
        ))}
      </Sheet>

      <Sheet i={3}>
        <path className={s.curve} d={CURVE} />
      </Sheet>
    </svg>
  );
}

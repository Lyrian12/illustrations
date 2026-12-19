import type { CSSProperties } from "react";
import s from "./clock.module.css";

/**
 * Explanation step 1 · "see how it's made, not just how it looks". An everyday object, an alarm
 * clock, is built in front of the reader in the order the text gives: the grid, the guides, the
 * shapes, the motion. Once the clock is whole, the grid and the guides step away and only the
 * finished object remains, ticking and ringing; then the paper comes back, the clock unbuilds the
 * way it came, and it starts again.
 *
 * Front view, one thin ink on paper like steps 2 and 3. Every stroke draws itself with
 * pathLength="1" and a dash; --o orders the strokes inside a stage. Under reduced motion the
 * finished clock rests alone, without grid or guides.
 */

const C = { x: 220, y: 158 }; // centre of the dial
const R = 74; // the case
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [C.x + r * Math.sin(a), C.y - r * Math.cos(a)].map((v) => +v.toFixed(2));
};

// twelve ticks, the quarters longer
const TICKS = Array.from({ length: 12 }, (_, k) => {
  const [x1, y1] = at(k * 30, k % 3 ? 60 : 54);
  const [x2, y2] = at(k * 30, 66);
  return `M${x1} ${y1}L${x2} ${y2}`;
}).join("");

// the construction lines: the axes, the bell axes at ±40°, the leg axes at ±145°
const AXES = [-40, 40, 145, -145]
  .map((d) => {
    const [x, y] = at(d, 118);
    return `M${C.x} ${C.y}L${x} ${y}`;
  })
  .join("");

const o = (n: number) => ({ "--o": n }) as CSSProperties;

export default function AlarmClock() {
  const grid = [];
  for (let x = 20; x < 440; x += 20) grid.push(`M${x} 0V330`);
  for (let y = 5; y < 330; y += 20) grid.push(`M0 ${y}H440`);

  return (
    <svg className={s.drawing} viewBox="0 0 440 330" preserveAspectRatio="xMidYMid meet">
      {/* 01 · the grid: squared paper, until the clock stands on its own */}
      <path className={s.grid} d={grid.join("")} />

      {/* 02 · the guides */}
      <g className={s.guides}>
        <path className={s.guide} pathLength={1} style={o(0)} d={`M${C.x} 30V286M80 ${C.y}H360`} />
        <circle className={s.guide} pathLength={1} style={o(1)} cx={C.x} cy={C.y} r={R} />
        <circle className={s.guide} pathLength={1} style={o(2)} cx={C.x} cy={C.y} r={R + 20} />
        <path className={s.guide} pathLength={1} style={o(3)} d={AXES} />
      </g>

      {/* 03 · the shapes; the ringing parts shake together in 04 */}
      <g className={s.shapes}>
        <g className={s.ring}>
          {[-40, 40].map((d, i) => (
            <g key={d} transform={`rotate(${d} ${C.x} ${C.y})`}>
              <path className={s.ink} pathLength={1} style={o(1 + i)}
                d={`M${C.x - 24} ${C.y - R - 10}A24 24 0 0 1 ${C.x + 24} ${C.y - R - 10}Z`} />
              <path className={s.ink} pathLength={1} style={o(1 + i)} d={`M${C.x} ${C.y - R}V${C.y - R - 10}`} />
            </g>
          ))}
        </g>
        <g className={s.hammer}>
          <path className={s.ink} pathLength={1} style={o(3)} d={`M${C.x} ${C.y - R}V${C.y - R - 16}`} />
          <circle className={s.ink} pathLength={1} style={o(3)} cx={C.x} cy={C.y - R - 19} r="3" />
        </g>
        {[145, -145].map((d) => (
          <path key={d} className={s.ink} pathLength={1} style={o(4)} transform={`rotate(${d} ${C.x} ${C.y})`}
            d={`M${C.x} ${C.y - R}V${C.y - R - 18}`} />
        ))}
        <circle className={`${s.ink} ${s.case}`} pathLength={1} style={o(0)} cx={C.x} cy={C.y} r={R} />
        <circle className={s.thin} pathLength={1} style={o(1)} cx={C.x} cy={C.y} r={R - 5} />
        <path className={s.thin} pathLength={1} style={o(5)} d={TICKS} />
        <g className={s.hour}>
          <path className={s.ink} pathLength={1} style={o(6)} d={`M${C.x} ${C.y}V${C.y - 34}`} />
        </g>
        <g className={s.minute}>
          <path className={s.ink} pathLength={1} style={o(6)} d={`M${C.x} ${C.y}V${C.y - 52}`} />
        </g>
        <circle className={s.pin} pathLength={1} style={o(7)} cx={C.x} cy={C.y} r="3" />
      </g>

    </svg>
  );
}

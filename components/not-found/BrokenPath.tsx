"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./not-found.module.css";
import { startBead } from "./bead";

/**
 * "404" as a pen-tool drawing whose path is broken: the 0 is missing most of its last quarter.
 *
 * The 0 is an ellipse, centre (240,104), radii 48 × 68, made of cubic Béziers whose handles are
 * 0.5523 × the radius long (26.5 and 37.6). It is drawn from R, clockwise, to T, then on to the
 * loose end; the rest, up to R, is only a dashed guide.
 *
 * A green bead lives on the path (bead.ts): it follows the curve, reaches the loose end, falls,
 * bumps into the last 4 and hops back to start again. With reduced motion it sits still at the end.
 */
const FOUR = "M112 36L40 128H144M112 36V172";
const FOUR_ANCHORS = [[112, 36], [40, 128], [144, 128], [112, 172]] as const;
const MISSING = "M240 36C266.5 36 288 66.4 288 104";

const LOOSE = { x: 264, y: 45.1 }; // where the path breaks off: on the ellipse, 30° after T
const f = (n: number) => +n.toFixed(2);

/**
 * The 0, from R round to T, then one more segment from T to its end `e`. The segment's handles go
 * from those of the 30° arc (e = LOOSE) to those of the full quarter (e = R), as `e` comes down.
 */
const zero = (e: { x: number; y: number }) => {
  const [dx, dy] = [e.x - 240, e.y - 36];
  const q = Math.min(1, Math.max(0, (dy - 9.1) / 58.9));
  const mix = (arc: number, quarter: number) => arc + (quarter - arc) * q;
  return (
    "M288 104C288 141.6 266.5 172 240 172C213.5 172 192 141.6 192 104C192 66.4 213.5 36 240 36" +
    `C${f(240 + mix(0.35, 0.5523) * dx)} 36 ${f(e.x - mix(0.3, 0) * dx)} ${f(e.y - mix(0.66, 0.5523) * dy)} ${f(e.x)} ${f(e.y)}`
  );
};

const delay = (sec: number) => ({ animationDelay: `${sec}s` }) as CSSProperties;

function Four({ x, d, ref }: { x: number; d: number; ref?: React.Ref<SVGGElement> }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g ref={ref} className={s.four}>
        <path className={s.line} pathLength={1} d={FOUR} style={delay(d)} />
        {FOUR_ANCHORS.map(([cx, cy], i) => (
          <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(d + i * 0.08)} />
        ))}
      </g>
    </g>
  );
}

export default function BrokenPath() {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const bead = useRef<SVGGElement>(null);
  const lastFour = useRef<SVGGElement>(null);

  useEffect(
    () => startBead({ svg: svg.current!, path: path.current!, bead: bead.current!, wall: lastFour.current! }),
    [],
  );

  return (
    <svg ref={svg} className={s.drawing} viewBox="0 0 480 208" role="img" aria-label="404">
      <path className={s.guide} d="M8 36H472M8 172H472" />

      <Four x={0} d={0.1} />
      <Four x={296} d={0.5} ref={lastFour} />

      <path className={s.missing} d={MISSING} />
      {/* the visible line animates with pathLength=1; the bead measures the plain copy under it */}
      <path ref={path} d={zero(LOOSE)} fill="none" />
      <path className={s.line} pathLength={1} d={zero(LOOSE)} style={delay(0.3)} />

      {[[240, 172], [192, 104], [240, 36], [288, 104]].map(([cx, cy], i) => (
        <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(0.4 + i * 0.1)} />
      ))}

      {/* the bead: placed by bead.ts; its parts are found by data-part */}
      <g ref={bead} className={s.bead} transform="translate(288 104)" aria-hidden="true">
        <g className={s.beadIn}>
          <g data-part="body">
            <circle className={s.beadBody} r="9" />
            <g data-part="eyes">
              {[-3.3, 3.3].map((x) => (
                <g key={x} transform={`translate(${x} -1.5)`}>
                  <circle r="2.9" fill="#fff" />
                  <circle data-part="pupil" r="1.5" fill="#080808" />
                </g>
              ))}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

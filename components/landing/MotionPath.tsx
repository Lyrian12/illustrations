import type { CSSProperties } from "react";
import s from "./hero.module.css";

/**
 * Hero drawing 04 · Motion: the vector, alive.
 *
 * The scaffolding is gone: only the finished curve from drawing 03 (at rest), with a faint ring at
 * each end of the route. A dot travels along it — out, back, out again — easing in and out, with
 * three fading echoes behind it as a trail. The echoes run the same motion a few hundredths of a
 * second late, so the trail is always behind the dot, whichever way it goes, and gathers into it
 * when it stops.
 *
 * In the hero's 12s cycle (timing in hero.module.css, "04 · Motion"): the curve draws like 03's,
 * the dot appears at A, travels 2.4→4.4s, 4.9→6.9s (back), 7.4→9.4s, and on that last arrival it
 * celebrates: it swells with a bounce, a ring ripples out, eight sparks burst and four bits of
 * confetti fly off. Then the curve leaves the way it came, taking the dot last.
 *
 * The moving dot is placed by SMIL, so it can't also be scaled by CSS: at the arrival it hands over
 * to an identical dot fixed at Z (.popDot), which does the celebrating.
 *
 * The travel is SMIL <animateMotion> along the curve itself. SMIL ignores prefers-reduced-motion,
 * so the moving copy is hidden under reduced motion and a still copy (.still) is shown instead.
 */
const CURVE = "M40 160C52 112 88 100 120 120C152 140 182 110 200 80";
const ENDS = [
  [40, 160],
  [200, 80],
] as const;
const [ZX, ZY] = ENDS[1];

// the celebration at Z: eight sparks (alternating long and short) and four bits of confetti between them
const polar = (deg: number, r: number) => [ZX + r * Math.cos((deg * Math.PI) / 180), ZY + r * Math.sin((deg * Math.PI) / 180)];
const f = (n: number) => +n.toFixed(2);
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const deg = i * 45 - 90;
  const [x1, y1] = polar(deg, 8);
  const [x2, y2] = polar(deg, i % 2 ? 14 : 18);
  return `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
});
const CONFETTI = [22.5, 112.5, 202.5, 292.5].map((deg) => {
  const [x, y] = polar(deg, 17);
  return { dx: f(x - ZX), dy: f(y - ZY) };
});

// where the dot is along the curve (0 = A, 1 = Z) at each fraction of the 12s cycle
const travel = {
  dur: "12s",
  keyPoints: "0;0;1;1;0;0;1;1",
  keyTimes: "0;0.2;0.3667;0.4083;0.575;0.6167;0.7833;1",
  keySplines: ["0 0 1 1", "0.45 0 0.55 1", "0 0 1 1", "0.45 0 0.55 1", "0 0 1 1", "0.45 0 0.55 1", "0 0 1 1"].join(";"),
  calcMode: "spline",
  repeatCount: "indefinite",
  path: CURVE,
} as const;

// the trail: smaller, fainter copies of the dot, each a little later
const ECHOES = [
  { lag: 0.06, r: 3, alpha: 0.4 },
  { lag: 0.12, r: 2.4, alpha: 0.24 },
  { lag: 0.18, r: 1.8, alpha: 0.12 },
];

export default function MotionPath() {
  return (
    <svg className={s.drawing} viewBox="0 0 240 240" aria-hidden="true">
      {ENDS.map(([x, y], i) => (
        <circle key={i} className={s.station} cx={x} cy={y} r="5" style={{ animationDelay: `${i * 0.1}s` } as CSSProperties} />
      ))}

      <path className={s.vecCurve} pathLength={1} d={CURVE} />

      {/* the moving version */}
      <g className={s.live}>
        {ECHOES.map((e) => (
          <circle key={e.lag} className={s.mover} cx="0" cy="0" r={e.r} style={{ fillOpacity: e.alpha } as CSSProperties}>
            <animateMotion begin={`${e.lag}s`} {...travel} />
          </circle>
        ))}
        <circle className={`${s.mover} ${s.moverHead}`} cx="0" cy="0" r="4">
          <animateMotion begin="0s" {...travel} />
        </circle>
      </g>

      {/* the celebration, on the last arrival at Z */}
      <g className={s.live}>
        <circle className={s.ripple} cx={ZX} cy={ZY} r="5" />
        {SPARKS.map((d) => (
          <path key={d} className={s.spark} pathLength={1} d={d} />
        ))}
        {CONFETTI.map((c) => (
          <circle key={`${c.dx},${c.dy}`} className={s.confetti} cx={ZX} cy={ZY} r="1.6" style={{ "--dx": `${c.dx}px`, "--dy": `${c.dy}px` } as CSSProperties} />
        ))}
        <circle className={`${s.moverHead} ${s.popDot}`} cx={ZX} cy={ZY} r="4" />
      </g>

      {/* the still version, for reduced motion: the dot resting midway */}
      <g className={s.still}>
        <circle className={`${s.mover} ${s.moverHead}`} cx="120" cy="120" r="4" />
      </g>
    </svg>
  );
}

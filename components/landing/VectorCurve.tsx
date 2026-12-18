import type { CSSProperties } from "react";
import s from "./hero.module.css";

/**
 * Hero drawing 03 · Vector: the gesture becomes a precise curve, and its middle handle drives it.
 *
 * Two cubic Bézier segments through the three points drawing 02 measured — A (40,160),
 * P (120,120), Z (200,80) — smooth at P (its two handles are collinear: one line through P).
 * Pen-tool notation: anchors are small squares, handles are thin lines ending in round knobs.
 *
 * In the hero's 12s cycle (timing in hero.module.css, "03 · Vector"): anchors appear, the curve
 * draws through them, the handles extend. Then, while the drawing holds, the middle handle moves
 * on its own — tilts one way, the other way, stretches long, comes back — and the curve reshapes
 * with it at every frame, because the handle's ends *are* the curve's control points. Then it
 * all leaves.
 *
 * The motion is SMIL (<animate> on the handle, the knobs and the curve's d, sharing one timeline):
 * CSS can't animate a path's shape everywhere. SMIL ignores prefers-reduced-motion, so the moving
 * copy is hidden under reduced motion and a still copy (.still) is shown instead.
 */
type Pt = readonly [number, number];
const A: Pt = [40, 160];
const P: Pt = [120, 120];
const Z: Pt = [200, 80];
const A_OUT: Pt = [52, 112]; // A's handle
const Z_IN: Pt = [182, 110]; // Z's handle

/*
 * The middle handle, as the vector from P to its "out" end (the "in" end is the mirror image).
 * At rest: (32, 20). Then: tilted +25°, tilted −25°, stretched ×1.6, back at rest.
 */
const POSES: Pt[] = [
  [32, 20], // rest (while the drawing builds)
  [32, 20], // rest
  [20.55, 31.65], // +25°: the hump and the dip both sharpen
  [37.45, 4.61], // −25°: the curve flattens almost straight through P
  [51.2, 32], // ×1.6: both bends swell
  [32, 20], // rest
  [32, 20], // rest (until it leaves)
];
// when each pose is reached, as a fraction of the 12s cycle: still until 2.6s, moving until 9.2s
const KEY_TIMES = "0;0.2167;0.3333;0.4667;0.6167;0.7667;1";
const EASE = "0.45 0 0.55 1";
const KEY_SPLINES = ["0 0 1 1", EASE, EASE, EASE, EASE, "0 0 1 1"].join(";");
const timeline = { dur: "12s", keyTimes: KEY_TIMES, keySplines: KEY_SPLINES, calcMode: "spline", repeatCount: "indefinite" } as const;

const inEnd = ([dx, dy]: Pt): Pt => [P[0] - dx, P[1] - dy];
const outEnd = ([dx, dy]: Pt): Pt => [P[0] + dx, P[1] + dy];
const f = (n: number) => +n.toFixed(2);
const pt = ([x, y]: Pt) => `${f(x)} ${f(y)}`;

const curve = (v: Pt) => `M${pt(A)}C${pt(A_OUT)} ${pt(inEnd(v))} ${pt(P)}C${pt(outEnd(v))} ${pt(Z_IN)} ${pt(Z)}`;
const handle = (v: Pt) => `M${pt(inEnd(v))}L${pt(outEnd(v))}`;
const values = (fn: (v: Pt) => string) => POSES.map(fn).join(";");

const REST = POSES[0];
const delay = (sec: number) => ({ animationDelay: `${sec}s` }) as CSSProperties;

/** A fixed handle: a line from an anchor to its knob. */
function FixedHandle({ from, to, d }: { from: Pt; to: Pt; d: number }) {
  return (
    <>
      <path className={s.handleLine} pathLength={1} d={`M${pt(from)}L${pt(to)}`} style={delay(d)} />
      <circle className={s.knob} cx={to[0]} cy={to[1]} r="2.6" style={delay(d)} />
    </>
  );
}

export default function VectorCurve() {
  return (
    <svg className={s.drawing} viewBox="0 0 240 240" aria-hidden="true">
      {/* the moving version */}
      <g className={s.live}>
        <FixedHandle from={A} to={A_OUT} d={0} />
        <FixedHandle from={Z} to={Z_IN} d={0.1} />

        {/* the middle handle: one line through P, and its two knobs */}
        <path className={s.handleLine} pathLength={1} d={handle(REST)} style={delay(0.05)}>
          <animate attributeName="d" values={values(handle)} {...timeline} />
        </path>
        <circle className={s.knob} cx={inEnd(REST)[0]} cy={inEnd(REST)[1]} r="2.6" style={delay(0.05)}>
          <animate attributeName="cx" values={values((v) => `${f(inEnd(v)[0])}`)} {...timeline} />
          <animate attributeName="cy" values={values((v) => `${f(inEnd(v)[1])}`)} {...timeline} />
        </circle>
        <circle className={s.knob} cx={outEnd(REST)[0]} cy={outEnd(REST)[1]} r="2.6" style={delay(0.05)}>
          <animate attributeName="cx" values={values((v) => `${f(outEnd(v)[0])}`)} {...timeline} />
          <animate attributeName="cy" values={values((v) => `${f(outEnd(v)[1])}`)} {...timeline} />
        </circle>

        {/* the curve: its control points at P are the handle's ends, so it follows the handle */}
        <path className={s.vecCurve} pathLength={1} d={curve(REST)}>
          <animate attributeName="d" values={values(curve)} {...timeline} />
        </path>
      </g>

      {/* the still version, for reduced motion */}
      <g className={s.still}>
        <FixedHandle from={A} to={A_OUT} d={0} />
        <FixedHandle from={Z} to={Z_IN} d={0} />
        <path className={s.handleLine} pathLength={1} d={handle(REST)} />
        <circle className={s.knob} cx={inEnd(REST)[0]} cy={inEnd(REST)[1]} r="2.6" />
        <circle className={s.knob} cx={outEnd(REST)[0]} cy={outEnd(REST)[1]} r="2.6" />
        <path className={s.vecCurve} pathLength={1} d={curve(REST)} />
      </g>

      {[A, P, Z].map((p, i) => (
        <rect key={i} className={s.anchor} x={p[0] - 3} y={p[1] - 3} width="6" height="6" style={delay(i * 0.1)} />
      ))}
    </svg>
  );
}

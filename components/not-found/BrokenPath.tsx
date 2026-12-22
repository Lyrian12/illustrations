import type { CSSProperties } from "react";
import s from "./not-found.module.css";

/**
 * "404" as a pen-tool drawing whose path is broken: the 0 is missing its last quarter.
 *
 * The 0 is an ellipse, centre (240,104), radii 48 × 68, made of cubic Béziers whose handles are
 * 0.5523 × the radius long (26.5 and 37.6). It is drawn from R, clockwise, to T; the quarter T → R
 * is only a dashed guide. A green point (the current of the landing page) follows the curve, finds
 * nothing after T, and falls.
 *
 * The lines draw once (CSS, not-found.module.css); the point loops (SMIL). SMIL ignores
 * prefers-reduced-motion, so the point is hidden there and the drawing is simply complete.
 */
const FOUR = "M112 36L40 128H144M112 36V172";
const FOUR_ANCHORS = [[112, 36], [40, 128], [144, 128], [112, 172]] as const;
const ZERO = "M288 104C288 141.6 266.5 172 240 172C213.5 172 192 141.6 192 104C192 66.4 213.5 36 240 36";
const MISSING = "M240 36C266.5 36 288 66.4 288 104";
const FALL = "C274 36 308 76 312 200"; // leaves T along its handle, then drops between the 0 and the 4

const delay = (sec: number) => ({ animationDelay: `${sec}s` }) as CSSProperties;

function Four({ x, d }: { x: number; d: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className={s.line} pathLength={1} d={FOUR} style={delay(d)} />
      {FOUR_ANCHORS.map(([cx, cy], i) => (
        <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(d + i * 0.08)} />
      ))}
    </g>
  );
}

export default function BrokenPath() {
  // hidden · along the 0 · past T, falling · hidden until the next round
  const loop = { dur: "6s", begin: "1.8s", repeatCount: "indefinite" } as const;
  return (
    <svg className={s.drawing} viewBox="0 0 480 208" role="img" aria-label="404">
      <path className={s.guide} d="M8 36H472M8 172H472" />

      <Four x={0} d={0.1} />
      <Four x={296} d={0.5} />

      <path className={s.missing} d={MISSING} />
      <path className={s.line} pathLength={1} d={ZERO} style={delay(0.3)} />

      {/* T's handle: its right end reaches for the curve that isn't there */}
      <g className={s.late}>
        <path className={s.handle} d="M213.5 36H266.5" />
        <circle className={s.knob} cx="213.5" cy="36" r="2.6" />
        <circle className={s.knob} cx="266.5" cy="36" r="2.6" />
      </g>
      {[[240, 172], [192, 104], [240, 36], [288, 104]].map(([cx, cy], i) => (
        <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(0.4 + i * 0.1)} />
      ))}

      <circle className={s.point} r="4.5" opacity="0">
        <animateMotion path={ZERO + FALL} keyPoints="0;0.58;1;1" keyTimes="0;0.5;0.72;1" calcMode="spline" keySplines="0.4 0 0.8 0.8;0.4 0.3 0.8 0.7;0 0 1 1" {...loop} />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.04;0.62;0.72;1" {...loop} />
      </circle>
    </svg>
  );
}

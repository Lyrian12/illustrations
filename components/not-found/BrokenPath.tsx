"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useSvgDrag } from "@/components/figures/useSvgDrag";
import s from "./not-found.module.css";
import { startBead } from "./bead";
import { Baby, Father, Grandfather, Hat, Mother, Twins } from "./Family";

/**
 * "404" as a pen-tool drawing whose path is broken: the 0 is missing most of its last quarter.
 *
 * The 0 is an ellipse, centre (240,104), radii 48 × 68, made of cubic Béziers whose handles are
 * 0.5523 × the radius long (26.5 and 37.6). It is drawn from R, clockwise, to T, then on to the
 * loose end; the rest, up to R, is only a dashed guide.
 *
 * A green bead lives on the path (bead.ts): it follows the curve, reaches the loose end, falls,
 * bumps into the last 4 and hops back to start again. With reduced motion it sits still at the end.
 *
 * The loose end can be dragged: the path follows it, and so does the bead. Let go and it springs
 * back; bring it close to R and it snaps on, the 0 is whole, and the bead goes round for good.
 * Enter or Space on the loose end mends it too. Its family is there as well (Family.tsx); the baby
 * shows the gesture along the gap, so nothing has to be explained in words.
 */
const FOUR = "M112 36L40 128H144M112 36V172";
const FOUR_ANCHORS = [[112, 36], [40, 128], [144, 128], [112, 172]] as const;
const MISSING = "M240 36C266.5 36 288 66.4 288 104";
const GAP = "M264 45.1C278.9 57.3 288 79.7 288 104"; // the missing 60°, from LOOSE to JOIN

const f = (n: number) => +n.toFixed(2);

const LOOSE = { x: 264, y: 45.1 }; // where the path breaks off: on the ellipse, 30° after T
const JOIN = { x: 288, y: 104 }; // R, where it should have ended
const SNAP = 18; // how close to R is close enough
const CONFETTI = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * 2 * Math.PI;
  const r = i % 2 ? 46 : 30;
  return { "--dx": `${f(Math.cos(a) * r)}px`, "--dy": `${f(Math.sin(a) * r)}px`, "--turn": `${i * 40}deg` } as CSSProperties;
});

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

function Four({ x, d, ref, children }: { x: number; d: number; ref?: React.Ref<SVGGElement>; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g ref={ref} className={s.four}>
        <path className={s.line} pathLength={1} d={FOUR} style={delay(d)} />
        {FOUR_ANCHORS.map(([cx, cy], i) => (
          <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(d + i * 0.08)} />
        ))}
        {children}
      </g>
    </g>
  );
}

type Props = { mended: boolean; onMend: () => void; grabLabel: string };

export default function BrokenPath({ mended, onMend, grabLabel }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const grip = useRef<SVGGElement>(null);
  const bead = useRef<SVGGElement>(null);
  const lastFour = useRef<SVGGElement>(null);
  const baby = useRef<SVGGElement>(null);
  const gap = useRef<SVGPathElement>(null);
  const end = useRef({ ...LOOSE }); // where the path ends right now
  const spring = useRef(0); // the animation frame bringing the end back
  const life = useRef<ReturnType<typeof startBead>>(null);

  /** Move the end of the path: both copies of the 0, and the grip on it. */
  const moveEnd = (x: number, y: number) => {
    end.current = { x, y };
    path.current?.setAttribute("d", zero(end.current));
    ink.current?.setAttribute("d", zero(end.current));
    grip.current?.setAttribute("transform", `translate(${f(x)} ${f(y)})`);
    life.current?.pathChanged();
  };

  /** A damped spring back to where the path broke off. */
  const springBack = () => {
    cancelAnimationFrame(spring.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return moveEnd(LOOSE.x, LOOSE.y);
    const v = { x: 0, y: 0 };
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.02, Math.max(0, now - last) / 1000);
      last = now;
      const { x, y } = end.current;
      v.x += ((LOOSE.x - x) * 260 - v.x * 11) * dt;
      v.y += ((LOOSE.y - y) * 260 - v.y * 11) * dt;
      const still = Math.hypot(v.x, v.y) < 1 && Math.hypot(LOOSE.x - x, LOOSE.y - y) < 0.2;
      if (still) return moveEnd(LOOSE.x, LOOSE.y);
      moveEnd(x + v.x * dt, y + v.y * dt);
      spring.current = requestAnimationFrame(frame);
    };
    spring.current = requestAnimationFrame(frame);
  };

  const mend = () => {
    if (mended) return;
    life.current?.hold(false);
    onMend();
  };

  const drag = useSvgDrag(svg, (p) => {
    if (mended) return;
    // stays inside the drawing
    moveEnd(Math.min(472, Math.max(8, p.x)), Math.min(204, Math.max(4, p.y)));
    if (Math.hypot(p.x - JOIN.x, p.y - JOIN.y) < SNAP) mend();
  });
  const letGo = () => {
    drag.onPointerUp();
    life.current?.hold(false);
    if (!mended) springBack();
  };

  useEffect(() => {
    life.current = startBead({
      svg: svg.current!, path: path.current!, bead: bead.current!, wall: lastFour.current!,
      baby: baby.current!, gap: gap.current!,
    });
    return () => {
      life.current?.stop();
      cancelAnimationFrame(spring.current);
    };
  }, []);

  // the 0 closes on R, or breaks again
  const wasMended = useRef(mended);
  useEffect(() => {
    if (wasMended.current === mended) return;
    wasMended.current = mended;
    cancelAnimationFrame(spring.current);
    life.current?.close(mended);
    if (mended) moveEnd(JOIN.x, JOIN.y);
    else springBack();
  }, [mended]);

  return (
    <svg ref={svg} className={s.drawing} viewBox="0 -20 480 228" role="group" aria-label="404" data-mended={mended || undefined}>
      <path className={s.guide} d="M8 36H472M8 172H472" />

      <Four x={0} d={0.1}>
        <Father />
        <Mother />
      </Four>
      <Four x={296} d={0.5} ref={lastFour}>
        <Grandfather />
      </Four>
      <Twins />

      <path className={s.missing} d={MISSING} />
      {/* the visible line animates with pathLength=1; the bead measures the plain copy under it */}
      <path ref={path} d={zero(LOOSE)} fill="none" />
      <path ref={ink} className={s.line} pathLength={1} d={zero(LOOSE)} style={delay(0.3)} />

      {[[240, 172], [192, 104], [240, 36], [288, 104]].map(([cx, cy], i) => (
        <rect key={i} className={s.anchor} x={cx - 3} y={cy - 3} width="6" height="6" style={delay(0.4 + i * 0.1)} />
      ))}

      {mended && (
        <g transform={`translate(${JOIN.x} ${JOIN.y})`} aria-hidden="true">
          {CONFETTI.map((style, i) => (
            <rect key={i} className={s.confetti} x="-2" y="-2" width="4" height={i % 3 ? 4 : 7} style={style} />
          ))}
        </g>
      )}

      {/* the thread Baby pulls along the gap, and Baby (both driven by bead.ts) */}
      <path ref={gap} className={s.thread} d={GAP} strokeDasharray="0 200" aria-hidden="true" />
      <g ref={baby} className={s.baby} transform="translate(306 18)" aria-hidden="true">
        <Baby />
      </g>

      {/* the loose end: a ring that asks to be grabbed */}
      <g
        ref={grip}
        className={s.grip}
        transform={`translate(${LOOSE.x} ${LOOSE.y})`}
        role="button"
        tabIndex={mended ? -1 : 0}
        aria-label={grabLabel}
        aria-hidden={mended || undefined}
        {...drag}
        onPointerDown={(e) => {
          cancelAnimationFrame(spring.current);
          life.current?.hold(true);
          drag.onPointerDown(e);
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          mend();
        }}
      >
        <circle r="20" fill="transparent" />
        <circle className={s.gripPulse} r="6" />
        <circle className={s.gripRing} r="6" />
      </g>

      {/* the bead: placed by bead.ts; its parts are found by data-part */}
      <g ref={bead} className={s.bead} transform="translate(288 104)" aria-hidden="true">
        <g className={s.beadIn}>
          <g data-part="body">
            <Hat r={9} />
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

import { useId, type CSSProperties, type ReactNode } from "react";
import s from "./family.module.css";

/**
 * The bead's family. Everyone is busy with the same problem, a page that can't be found:
 *   Father looks for it, Mother is lost in her map, Grandfather fishes and only ever catches a 404,
 *   the Twins carry the missing piece of the 0, and Baby shows how to mend it (moved by bead.ts).
 * All are beads with the same eyes, in shades of one green. When the 0 is mended ([data-mended] on
 * the drawing) they drop what they were doing, put on a hat and jump.
 *
 * Coordinates are the drawing's; those of Father, Mother and Grandfather are local to the 4 they
 * sit on, so they move with it when it rocks or jumps.
 */
type BodyProps = { r: number; shade: string; look?: [number, number]; blink?: number; children?: ReactNode };

/** The party hat of a bead of radius `r`, hidden until the 0 is mended. */
export function Hat({ r }: { r: number }) {
  return <path className={s.hat} d={`M${-r * 0.5} ${-r * 0.82}L0 ${-r * 1.95}L${r * 0.5} ${-r * 0.82}Z`} />;
}

/** A bead centred on 0,0: body, two eyes looking towards `look`, and its hat. */
function Body({ r, shade, look = [0, 0], blink = 0, children }: BodyProps) {
  return (
    <>
      <Hat r={r} />
      <circle r={r} style={{ fill: shade }} />
      <g className={s.eyes} style={{ animationDelay: `${blink}s` }}>
        {[-0.37, 0.37].map((x) => (
          <g key={x} transform={`translate(${x * r} ${-0.17 * r})`}>
            <circle r={r * 0.32} fill="#fff" />
            <circle cx={look[0] * r * 0.14} cy={look[1] * r * 0.14} r={r * 0.17} fill="#080808" />
          </g>
        ))}
      </g>
      {children}
    </>
  );
}

/** Places a member, brings it in after `d` seconds, and is what jumps at the party. */
function Member({ x, y, d, children }: { x: number; y: number; d: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <g className={s.enter} style={{ animationDelay: `${d}s` }}>
        <g className={s.member} style={{ "--beat": `${(d * 0.7) % 0.6}s` } as CSSProperties}>{children}</g>
      </g>
    </g>
  );
}

const shade = {
  father: "color-mix(in oklab, var(--green) 78%, #06281a)",
  mother: "color-mix(in oklab, var(--green) 82%, #0b8fa8)",
  grandfather: "color-mix(in oklab, var(--green) 48%, #8a918d)",
  twins: "color-mix(in oklab, var(--green) 62%, #b5d334)",
  baby: "color-mix(in oklab, var(--green) 62%, #c9f5dd)",
};

/* ─── Father ─── on top of the first 4, searching the horizon, one side then the other */
export function Father() {
  return (
    <Member x={112} y={21} d={1.2}>
      <g className={s.search}>
        <Body r={12} shade={shade.father} look={[1, 0]} blink={0.7} />
        <g className={`${s.telescope} ${s.prop}`}>
          <path className={s.solid} d="M7 -4.2L17 -5.4V1.4L7 0.2Z" />
          <path className={s.paper} d="M17 -6.2L29 -7.6V3.6L17 2.2Z" />
        </g>
      </g>
    </Member>
  );
}

/* ─── Mother ─── inside the first 4, with a map that makes no more sense upside down */
export function Mother() {
  return (
    <Member x={87} y={117} d={1.35}>
      <Body r={11} shade={shade.mother} look={[0, 1]} blink={2.1} />
      <g className={s.prop}>
        <g className={s.map}>
          <path className={s.paper} d="M-15 -7L-5 -5L5 -7L15 -5V7L5 5L-5 7L-15 5Z" />
          <path className={s.fold} d="M-5 -5V7M5 -7V5" />
          <path className={s.route} d="M-11 2C-8 -5 -3 5 1 0S7 -3 9 -1" />
          <path className={s.cross} d="M8.5 -3L12 0.5M12 -3L8.5 0.5" />
        </g>
        <text className={s.question} x="13" y="-13">?</text>
      </g>
    </Member>
  );
}

/* ─── Grandfather ─── at the end of the last 4's bar, fishing under the baseline */
export function Grandfather() {
  const water = useId();
  return (
    <>
      {/* seen only between the rod's tip and the baseline: below it, under water */}
      <clipPath id={water}><rect x="140" y="92" width="60" height="80" /></clipPath>
      <Member x={127} y={118} d={1.5}>
        <Body r={10} shade={shade.grandfather} look={[1, 0.5]} blink={1.3}>
          <path className={s.glasses} d="M-7.6 -1.7a3.9 3.9 0 1 0 7.8 0a3.9 3.9 0 1 0 -7.8 0M-0.2 -1.7a3.9 3.9 0 1 0 7.8 0a3.9 3.9 0 1 0 -7.8 0" />
        </Body>
      </Member>
      <g className={s.enter} style={{ animationDelay: "1.6s" }} aria-hidden="true">
        <path className={s.rod} d="M133 122L166 92" />
        <g clipPath={`url(#${water})`}>
          <g className={s.catch}>
            <path className={s.thread} d="M166 0V108" />
            <path className={s.paper} d="M156.5 108H171L175.5 112.5V132H156.5Z" />
            <path className={s.fold} d="M171 108V112.5H175.5" />
            <text className={s.code} x="166" y="124">404</text>
          </g>
        </g>
        <path className={s.ripple} d="M158 172H174" />
      </g>
    </>
  );
}

/* ─── The twins ─── on the baseline, carrying the very piece the 0 is missing (60° of it, laid flat) */
export function Twins() {
  return (
    <g className={s.carry}>
      <path className={`${s.piece} ${s.enter}`} style={{ animationDelay: "1.7s" }} d="M133 157Q164 141 195 157" />
      {[{ x: 141, d: 1.6, look: [1, -0.6] as const }, { x: 187, d: 1.75, look: [0.6, -1] as const }].map(({ x, d, look }, i) => (
        <Member key={x} x={x} y={164.5} d={d}>
          <g className={i ? `${s.step} ${s.stepOther}` : s.step}>
            <path className={`${s.arms} ${s.prop}`} d="M-3 -6V-10M3 -6V-11" />
            <Body r={7.5} shade={shade.twins} look={[look[0], look[1]]} blink={0.4 + i * 1.4} />
          </g>
        </Member>
      ))}
    </g>
  );
}

/* ─── Baby ─── floats along the gap with a balloon, pulling a thread from the loose end to the join.
   bead.ts moves the group and draws the thread. */
export function Baby() {
  return (
    <g className={s.enter} style={{ animationDelay: "1.8s" }}>
      <g className={s.member}>
        <path className={s.thread} d="M0 -5C-2 -9 2 -11 0 -15" />
        <path style={{ fill: shade.father }} d="M0 -15C-7 -19 -6 -28 0 -28S7 -19 0 -15Z" />
        <Body r={6.5} shade={shade.baby} look={[-1, 0.4]} blink={2.6} />
      </g>
    </g>
  );
}

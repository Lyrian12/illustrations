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

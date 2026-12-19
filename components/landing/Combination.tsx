import { useId, type CSSProperties, type ReactNode } from "react";
import s from "./combination.module.css";

/**
 * Explanation step 3 · "a handful of techniques sit behind almost every illustration; each new
 * figure is a combination you can reason about". Four small sheets lie apart in isometric view,
 * one technique on each: a path (anchors and a handle), dashes, a mask (a window cut in a hatch),
 * and motion along a curve. They slide together into one larger sheet, and the new figure that
 * appears there is made of all four: a path, drawn in marching dashes, revealed through a growing
 * circular mask, with a point travelling along it. Then the figure lifts and the four come back.
 *
 * Same line language as steps 1 and 2: one thin ink on paper. Each sheet is drawn flat and laid
 * down by the isometric top-face matrix. Under reduced motion the finished combination rests.
 * Ids are prefixed fig-combine- and end with a useId suffix, so several copies on one page (lesson
 * 19) never share a mask.
 */

const ISO = "matrix(.866 .5 -.866 .5 0 0)";
const TILE = 64;
const BIG = 150;
// the combined figure, on the big sheet
const CURVE = "M18 120C30 52 70 40 78 78C86 116 120 108 132 30";

// where each tile rests, as an offset of its centre from the centre of the drawing (screen px)
const tiles = (windowId: string): { x: number; y: number; glyph: ReactNode }[] => [
  {
    // path: a curve, its two anchors and one handle
    x: 0, y: -98,
    glyph: (
      <>
        <path className={s.line} d="M12 50C18 24 40 18 52 14" />
        <path className={s.thin} d="M12 50L18 24" />
        <circle className={s.knob} cx="18" cy="24" r="1.6" />
        <rect className={s.anchor} x="9.5" y="47.5" width="5" height="5" />
        <rect className={s.anchor} x="49.5" y="11.5" width="5" height="5" />
      </>
    ),
  },
  {
    // dashes
    x: 122, y: 0,
    glyph: <path className={`${s.line} ${s.dashed}`} d="M12 50C24 30 40 34 52 14" />,
  },
  {
    // mask: hatching seen only through a round window
    x: 0, y: 98,
    glyph: (
      <>
        <g clipPath={`url(#${windowId})`}>
          <path className={s.thin} d="M0 40L40 0M8 48L48 8M16 56L56 16M24 64L64 24M-8 32L32 -8" />
        </g>
        <circle className={s.line} cx="32" cy="32" r="15" />
        <rect className={`${s.thin} ${s.dashed}`} x="10" y="10" width="44" height="44" />
      </>
    ),
  },
  {
    // motion along a curve: the route, the point, the way it goes
    x: -122, y: 0,
    glyph: (
      <>
        <path className={`${s.thin} ${s.dashed}`} d="M12 48Q32 4 52 48" />
        <path className={s.thin} d="M46 40L52 48L53 38" />
        <circle className={s.dot} cx="32" cy="26" r="3" />
      </>
    ),
  },
];

function Sheet({ size, top, children }: { size: number; top?: boolean; children: ReactNode }) {
  // centred on the origin: the sheet's centre lands on (0, 0) on screen
  return (
    <g transform={`translate(0 ${-size / 2})`}>
      <g transform={ISO}>
        <rect className={top ? `${s.sheet} ${s.big}` : s.sheet} width={size} height={size} />
        {children}
      </g>
    </g>
  );
}

export default function Combination() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = { window: `fig-combine-window-${uid}`, sheet: `fig-combine-sheet-${uid}`, mask: `fig-combine-mask-${uid}` };
  return (
    <svg className={s.drawing} viewBox="0 0 440 330" preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={ids.window}>
          <circle cx="32" cy="32" r="15" />
        </clipPath>
        <clipPath id={ids.sheet}>
          <rect width={BIG} height={BIG} />
        </clipPath>
        <mask id={ids.mask} maskUnits="userSpaceOnUse" x="0" y="0" width={BIG} height={BIG}>
          <circle className={s.reveal} cx="75" cy="75" fill="#fff" />
        </mask>
      </defs>

      <g transform="translate(220 165)">
        {/* the combined figure, on the big sheet */}
        <g className={s.result}>
          <Sheet size={BIG} top>
            <g mask={`url(#${ids.mask})`}>
              <path className={`${s.curve} ${s.march}`} d={CURVE} />
            </g>
            <g clipPath={`url(#${ids.sheet})`}>
              <circle className={`${s.revealEdge} ${s.reveal}`} cx="75" cy="75" />
            </g>
            <circle className={s.mover} r="3.2" style={{ offsetPath: `path("${CURVE}")` } as CSSProperties} />
          </Sheet>
        </g>

        {/* the four techniques, apart, then sliding in */}
        {tiles(ids.window).map((t, i) => (
          <g key={i} className={s.tile} style={{ "--x": `${t.x}px`, "--y": `${t.y}px` } as CSSProperties}>
            <Sheet size={TILE}>{t.glyph}</Sheet>
          </g>
        ))}
      </g>
    </svg>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A green current running through the frame's wires (see "Frame" in globals.css).
 *
 * Each wire is cut at its rings: a rule between its two rings, a rail between two crossings.
 * On every piece one small pulse travels from ring to ring, goes once round the ring it reaches,
 * then turns back and does the same at the other end, forever. The pulse is symmetric (bright
 * centre, faint ends) so it reads the same in both directions.
 *
 * The geometry is measured from the page: the rings (.joint) give the crossings, so the current
 * stays on the lines whatever the width. The pulse moves at SPEED px/s on every piece, slow
 * enough to sit in the corner of the eye without pulling it away from the text.
 */

const SPEED = 64; // px per second along a wire
const R = 4; // ring radius: the 9px .joint with its 1px border, measured at the border's centre
const PULSE = 56; // full length of a pulse, faint ends included
// three strokes of the same centre: a wide faint glow, a body, a bright head
const LAYERS = [
  { len: PULSE, width: 1, opacity: 0.22 },
  { len: PULSE * 0.5, width: 1, opacity: 0.5 },
  { len: PULSE * 0.18, width: 1.5, opacity: 1 },
];

type Piece = { d: string; len: number };

/** a full turn round the ring at (cx, cy), starting and ending at (cx + dx·R, cy + dy·R) */
function ring(dx: number, dy: number) {
  return `a ${R} ${R} 0 1 1 ${-2 * R * dx} ${-2 * R * dy} a ${R} ${R} 0 1 1 ${2 * R * dx} ${2 * R * dy}`;
}

/** ring A → straight wire → ring B, A and B on the same horizontal or vertical line */
function piece(ax: number, ay: number, bx: number, by: number): Piece {
  const vertical = ax === bx;
  const dx = vertical ? 0 : 1;
  const dy = vertical ? 1 : 0;
  const sx = ax + dx * R, sy = ay + dy * R; // where the wire leaves ring A
  const ex = bx - dx * R, ey = by - dy * R; // where it meets ring B
  const wire = Math.hypot(ex - sx, ey - sy);
  return {
    d: `M ${sx} ${sy} ${ring(dx, dy)} L ${ex} ${ey} ${ring(-dx, -dy)}`,
    len: wire + 2 * (2 * Math.PI * R),
  };
}

/**
 * rails: false for the navbar, which only has its rule (the rails through it belong to the page).
 * phase (0–1) shifts every pulse, so two currents with wires of the same length don't move in step.
 */
export default function FrameCurrent({ rails = true, phase = 0 }: { rails?: boolean; phase?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [frame, setFrame] = useState<{ w: number; h: number; pieces: Piece[] } | null>(null);

  useEffect(() => {
    const main = ref.current?.parentElement;
    if (!main) return;

    function measure() {
      if (!main) return;
      const box = main.getBoundingClientRect();
      const centre = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      };
      const starts = [...main.querySelectorAll(".joint--start")].map(centre).sort((a, b) => a.y - b.y);
      const ends = [...main.querySelectorAll(".joint--end")].map(centre).sort((a, b) => a.y - b.y);
      if (!starts.length || starts.length !== ends.length) return;

      // the rails begin under the navbar's rule, whose rings sit on the page's top padding
      const top = parseFloat(getComputedStyle(main).paddingTop) + 0.5;
      const pieces: Piece[] = [];
      // the rules: left ring → right ring
      starts.forEach((s, i) => pieces.push(piece(s.x, s.y, ends[i].x, ends[i].y)));
      // the rails: crossing → next crossing, on each side
      if (rails) for (const rail of [starts, ends]) {
        const ys = [top, ...rail.map((p) => p.y)];
        for (let i = 0; i < ys.length - 1; i++) pieces.push(piece(rail[0].x, ys[i], rail[0].x, ys[i + 1]));
      }
      setFrame({ w: box.width, h: box.height, pieces });
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    return () => ro.disconnect();
  }, [rails]);

  return (
    <svg
      ref={ref}
      className="frame-current"
      width={frame?.w ?? 0}
      height={frame?.h ?? 0}
      aria-hidden="true"
      focusable="false"
    >
      {frame?.pieces.map((p, i) => {
        const duration = p.len / SPEED;
        // spread the pulses so they never move in step: each starts at its own point of its trip
        const delay = -((phase + i * 0.37) % 1) * duration * 2;
        return (
          <g key={i}>
            {LAYERS.map((l) => (
              <path
                key={l.len}
                d={p.d}
                strokeWidth={l.width}
                strokeOpacity={l.opacity}
                strokeDasharray={`${l.len} ${p.len + PULSE}`}
                style={{
                  // the pulse's centre travels from PULSE/2 to len − PULSE/2; each layer is centred on it
                  ["--from" as string]: `${-(PULSE / 2 - l.len / 2)}px`,
                  ["--to" as string]: `${-(p.len - PULSE / 2 - l.len / 2)}px`,
                  animationDuration: `${duration}s`,
                  animationDelay: `${delay}s`,
                }}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

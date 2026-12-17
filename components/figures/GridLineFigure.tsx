"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { clamp, lerp } from "@/lib/geometry";

/*
 * Lesson 10 — Line on a grid. Inspired by Amit Patel's "Line drawing on a grid"
 * (redblobgames.com/grids/line-drawing) and his "Making of" walkthrough.
 *
 *   1  a 22 × 10 grid of tiles               4  round each sample to a tile
 *   2  two endpoints and the ideal line       5  drag the endpoints
 *   3  N + 1 evenly spaced samples            6  big hit areas, keyboard, final
 */
export const GRID_LINE_STEPS = 6;

const COLS = 22;
const ROWS = 10;
const S = 20; // tile size
const OX = 20; // grid origin
const OY = 20;
const VIEW = { x: 0, y: 0, width: 480, height: 244 };

type Cell = { x: number; y: number };
const center = (c: Cell) => ({ x: OX + (c.x + 0.5) * S, y: OY + (c.y + 0.5) * S });

/** The algorithm: N = diagonal distance; sample N + 1 points; round each to a tile. */
function lineCells(a: Cell, b: Cell) {
  const N = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  const samples = Array.from({ length: N + 1 }, (_, i) => {
    const t = N === 0 ? 0 : i / N;
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
  });
  return { N, samples, cells: samples.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })) };
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Tiles",
  2: "Step 2 · Two endpoints",
  3: "Step 3 · Evenly spaced samples",
  4: "Step 4 · Round to tiles",
  5: "Step 5 · Drag the endpoints",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Les cases",
  2: "Étape 2 · Deux extrémités",
  3: "Étape 3 · Des échantillons réguliers",
  4: "Étape 4 · Arrondir aux cases",
  5: "Étape 5 · Déplacer les extrémités",
};

export default function GridLineFigure({ step = GRID_LINE_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= GRID_LINE_STEPS;
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<number | null>(null);
  const [ends, setEnds] = useState<[Cell, Cell]>([{ x: 2, y: 7 }, { x: 17, y: 2 }]);
  const { N, samples, cells } = lineCells(ends[0], ends[1]);
  const lit = new Set(cells.map((c) => `${c.x},${c.y}`));

  /** Screen pixels → SVG user units → tile, clamped to the grid. */
  function toCell(e: PointerEvent): Cell | null {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return {
      x: clamp(Math.floor((p.x - OX) / S), 0, COLS - 1),
      y: clamp(Math.floor((p.y - OY) / S), 0, ROWS - 1),
    };
  }

  /** Move endpoint i to a tile — or to f(current tile), so rapid key presses build on each other. */
  const move = (i: number, to: Cell | ((c: Cell) => Cell)) =>
    setEnds((prev) => {
      const c = typeof to === "function" ? to(prev[i]) : to;
      if (prev[i].x === c.x && prev[i].y === c.y) return prev; // no re-render if the tile didn't change
      const next: [Cell, Cell] = [...prev];
      next[i] = c;
      return next;
    });

  const handlers = (i: number) =>
    step >= 5
      ? {
          onPointerDown: (e: PointerEvent<SVGCircleElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId); // keep getting moves even off the handle
            dragging.current = i;
          },
          onPointerMove: (e: PointerEvent<SVGCircleElement>) => {
            if (dragging.current !== i) return;
            const c = toCell(e);
            if (c) move(i, c);
          },
          onPointerUp: () => (dragging.current = null),
          onPointerCancel: () => (dragging.current = null),
        }
      : {};

  const keys = (i: number) => (e: KeyboardEvent<SVGCircleElement>) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    move(i, (c) => ({ x: clamp(c.x + d[0], 0, COLS - 1), y: clamp(c.y + d[1], 0, ROWS - 1) }));
  };

  const [a, b] = ends.map(center);

  return (
    <Figure
      title={final ? tr("Line on a Grid", "Ligne sur une grille") : TITLES[step]}
      label={final ? tr("Two draggable endpoints on a tile grid; the tiles a straight line passes through are found by sampling the line evenly and rounding each sample to a tile.", "Deux extrémités déplaçables sur une grille ; les cases traversées par la droite sont trouvées en l'échantillonnant régulièrement et en arrondissant chaque échantillon à une case.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg ref={svgRef} className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none">
          {!final && step <= 1 && <Grid {...VIEW} step={20} />}

          {/* tiles: lit ones from step 4 */}
          {Array.from({ length: ROWS }, (_, y) =>
            Array.from({ length: COLS }, (_, x) => (
              <rect
                key={`${x},${y}`}
                className={step >= 4 && lit.has(`${x},${y}`) ? s.cellOn : s.cell}
                x={OX + x * S}
                y={OY + y * S}
                width={S}
                height={S}
              />
            )),
          )}

          {/* the ideal line, wide and translucent, so the tiles read as its approximation */}
          {step >= 2 && <path className={s.track} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />}

          {/* evenly spaced samples, before rounding */}
          {step >= 3 &&
            samples.map((p, i) => {
              const c = center(p);
              return <circle key={i} className={s.accentDot} cx={c.x} cy={c.y} r={step >= 4 ? 1.5 : 2.5} />;
            })}

          {/* endpoints: a big invisible hit circle + the visible handle */}
          {step >= 2 &&
            ends.map((c, i) => {
              const p = center(c);
              return (
                <g key={i}>
                  {final && (
                    <circle
                      className={s.hit}
                      cx={p.x}
                      cy={p.y}
                      r={16}
                      tabIndex={0}
                      role="slider"
                      aria-label={tr(`Endpoint ${i + 1}, column ${c.x}, row ${c.y}. Use arrow keys to move.`, `Extrémité ${i + 1}, colonne ${c.x}, ligne ${c.y}. Flèches pour déplacer.`)}
                      aria-valuetext={tr(`column ${c.x}, row ${c.y}`, `colonne ${c.x}, ligne ${c.y}`)}
                      onKeyDown={keys(i)}
                      {...handlers(i)}
                    />
                  )}
                  <circle
                    className={s.handle}
                    cx={p.x}
                    cy={p.y}
                    r={6}
                    style={step === 5 ? { cursor: "grab", touchAction: "none" } : { pointerEvents: final ? "none" : undefined }}
                    {...(step === 5 ? handlers(i) : {})}
                  />
                </g>
              );
            })}

          {step >= 3 && (
            <text className={s.small} x={OX} y={OY + ROWS * S + 16}>
              {`N = max(|Δx|, |Δy|) = max(${Math.abs(ends[1].x - ends[0].x)}, ${Math.abs(ends[1].y - ends[0].y)}) = ${N} → ${N + 1} ${tr("samples", "échantillons")}`}
            </text>
          )}
        </svg>
      </div>
    </Figure>
  );
}

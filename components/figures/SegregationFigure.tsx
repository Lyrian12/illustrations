"use client";

import { useEffect, useRef, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { mulberry32, randInt, shuffle } from "@/lib/random";

/*
 * Lesson 14 — Segregation. Inspired by Vi Hart & Nicky Case's "Parable of the Polygons" (ncase.me/polygons),
 * after Thomas Schelling's 1971 model.
 *
 *   1  a grid of two kinds of residents, some empty cells    4  unhappy residents move: Step / Play
 *   2  one resident's eight neighbours                       5  a live chart of "how alike are neighbourhoods"
 *   3  the rule: unhappy if < 1/3 of neighbours alike        6  a slider for the threshold (final)
 */
export const SEGREGATION_STEPS = 6;

const VIEW = { x: 0, y: 14, width: 480, height: 200 };
const W = 20; // columns
const H = 12; // rows
const C = 13; // cell size → 260 × 156
const GX = 24;
const GY = 36;
const CHART = { x: 316, y: 36, w: 140, h: 156, ticks: 16 };
const EMPTY = 0, TRI = 1, SQR = 2;
type Cell = typeof EMPTY | typeof TRI | typeof SQR;

/** 45% triangles, 45% squares, 10% empty, shuffled with a seed. */
function initial(seed: number): Cell[] {
  const n = W * H;
  const tri = Math.round(n * 0.45), sq = Math.round(n * 0.45);
  const cells: Cell[] = [...Array(tri).fill(TRI), ...Array(sq).fill(SQR), ...Array(n - tri - sq).fill(EMPTY)];
  return shuffle(cells, mulberry32(seed));
}

/** The up-to-8 cells around index i (no wrapping at the edges). */
function neighbours(i: number) {
  const x = i % W, y = Math.floor(i / W);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && nx < W && ny >= 0 && ny < H) out.push(ny * W + nx);
    }
  return out;
}
const NEIGHBOURS = Array.from({ length: W * H }, (_, i) => neighbours(i));

/** Fraction of occupied neighbours that are the same kind (1 if it has no neighbours at all). */
function alike(cells: Cell[], i: number) {
  let same = 0, occupied = 0;
  for (const j of NEIGHBOURS[i]) {
    if (cells[j] === EMPTY) continue;
    occupied++;
    if (cells[j] === cells[i]) same++;
  }
  return { same, occupied, frac: occupied ? same / occupied : 1 };
}

/** One round: every unhappy resident (in random order) moves to a random empty cell. */
function tick(cells: Cell[], threshold: number, rand: () => number): Cell[] {
  const next = cells.slice();
  const unhappy = shuffle(next.map((c, i) => i).filter((i) => next[i] !== EMPTY && alike(next, i).frac < threshold), rand);
  const empties = next.map((c, i) => i).filter((i) => next[i] === EMPTY);
  for (const i of unhappy) {
    const k = randInt(rand, empties.length);
    const j = empties[k];
    next[j] = next[i];
    next[i] = EMPTY;
    empties[k] = i; // the cell just vacated is now empty
  }
  return next;
}

/** The metric: average "alike" fraction over all residents. */
const segregation = (cells: Cell[]) => {
  let sum = 0, n = 0;
  cells.forEach((c, i) => { if (c !== EMPTY) { sum += alike(cells, i).frac; n++; } });
  return sum / n;
};

const cx = (i: number) => GX + (i % W) * C + C / 2;
const cy = (i: number) => GY + Math.floor(i / W) * C + C / 2;

function Resident({ kind, i, happy }: { kind: Cell; i: number; happy: boolean }) {
  const x = cx(i), y = cy(i);
  // shape carries the kind (not only colour); filled = happy, hollow = unhappy
  const cls = `${kind === TRI ? s.dot : s.pos} ${happy ? "" : s.unhappy}`;
  return kind === TRI ? (
    <path className={cls} d={`M${x} ${y - 4.2}L${x + 4.5} ${y + 3.6}L${x - 4.5} ${y + 3.6}Z`} />
  ) : (
    <rect className={cls} x={x - 3.6} y={y - 3.6} width={7.2} height={7.2} rx={1} />
  );
}

const FOCUS = 5 * W + 7; // the resident step 2 explains

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Two kinds of residents",
  2: "Step 2 · Eight neighbours",
  3: "Step 3 · The rule",
  4: "Step 4 · Unhappy residents move",
  5: "Step 5 · Measure it",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Deux sortes d'habitants",
  2: "Étape 2 · Huit voisins",
  3: "Étape 3 · La règle",
  4: "Étape 4 · Les mécontents déménagent",
  5: "Étape 5 · Mesurer",
};

export default function SegregationFigure({ step = SEGREGATION_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= SEGREGATION_STEPS;
  const [seed, setSeed] = useState(4);
  const [threshold, setThreshold] = useState(1 / 3);
  const [cells, setCells] = useState<Cell[]>(() => initial(4));
  const [history, setHistory] = useState<number[]>(() => [segregation(initial(4))]);
  const [playing, setPlaying] = useState(false);
  const [rounds, setRounds] = useState(0); // counted separately: history only keeps the last few points
  const rand = useRef(mulberry32(1000 + 4));

  const rule = step >= 3;
  const unhappyCount = rule ? cells.filter((c, i) => c !== EMPTY && alike(cells, i).frac < threshold).length : 0;

  // Computed outside any state updater: updaters must be pure (React may run them twice in dev),
  // and tick() advances the random generator.
  const advance = () => {
    const next = tick(cells, threshold, rand.current);
    setCells(next);
    setHistory((h) => [...h, segregation(next)].slice(-CHART.ticks - 1));
    setRounds((r) => r + 1);
  };

  useEffect(() => {
    if (!playing) return;
    if (unhappyCount === 0) { setPlaying(false); return; } // settled: nothing left to do
    const id = setTimeout(advance, 350);
    return () => clearTimeout(id);
  });

  const reset = (newSeed = seed + 1) => {
    setPlaying(false);
    setSeed(newSeed);
    const c = initial(newSeed);
    rand.current = mulberry32(1000 + newSeed);
    setCells(c);
    setHistory([segregation(c)]);
    setRounds(0);
  };

  const f = alike(cells, FOCUS);
  const chartX = (k: number) => CHART.x + (k / CHART.ticks) * CHART.w;
  const chartY = (v: number) => CHART.y + CHART.h - v * CHART.h;

  return (
    <Figure
      title={final ? tr("Segregation", "Ségrégation") : TITLES[step]}
      label={final ? tr("Triangles and squares move when fewer than a third of their neighbours are like them; a mild preference produces strongly segregated neighbourhoods.", "Triangles et carrés déménagent quand moins d'un tiers de leurs voisins leur ressemblent ; une légère préférence produit des quartiers très ségrégués.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 1 && <Grid {...VIEW} />}

          {/* the board */}
          <rect className={s.cell} x={GX} y={GY} width={W * C} height={H * C} />
          {cells.map((c, i) => (c === EMPTY ? null : <Resident key={i} kind={c} i={i} happy={!rule || alike(cells, i).frac >= threshold} />))}

          {/* step 2: one resident's neighbourhood */}
          {step === 2 && (
            <g>
              <rect className={s.ring} x={cx(FOCUS) - 1.5 * C} y={cy(FOCUS) - 1.5 * C} width={3 * C} height={3 * C} rx={3} />
              <rect className={s.ring} x={cx(FOCUS) - C / 2} y={cy(FOCUS) - C / 2} width={C} height={C} rx={2} />
            </g>
          )}

          {/* captions under the board */}
          {step === 2 && (
            <text className={s.text} x={GX} y={GY + H * C + 18}>
              {tr(`${f.same} of ${f.occupied} neighbours alike = ${Math.round(f.frac * 100)}%`, `${f.same} voisins semblables sur ${f.occupied} = ${Math.round(f.frac * 100)} %`)}
            </text>
          )}
          {rule && (
            <text className={s.text} x={GX} y={GY + H * C + 18}>
              {tr(`${unhappyCount} unhappy (hollow) · move if under ${Math.round(threshold * 100)}% alike`, `${unhappyCount} mécontents (évidés) · déménage sous ${Math.round(threshold * 100)} % de semblables`)}
            </text>
          )}

          {/* the metric over time */}
          {step >= 5 && (
            <g>
              <text className={s.text} x={CHART.x} y={CHART.y - 8}>{tr("how alike, on average", "ressemblance moyenne")}</text>
              <rect className={s.cell} x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} />
              {[0.25, 0.5, 0.75].map((v) => (
                <g key={v}>
                  <path className={s.guide} d={`M${CHART.x} ${chartY(v)}H${CHART.x + CHART.w}`} />
                  <text className={s.small} x={CHART.x + CHART.w + 4} y={chartY(v) + 3}>{`${v * 100}%`}</text>
                </g>
              ))}
              <path className={s.line} d={history.map((v, k) => `${k ? "L" : "M"}${chartX(k)} ${chartY(v)}`).join("")} />
              <circle className={s.accentDot} cx={chartX(history.length - 1)} cy={chartY(history[history.length - 1])} r={2.5} />
              <text className={s.small} x={CHART.x + CHART.w} y={CHART.y + CHART.h + 12} textAnchor="end">{tr(`rounds → (${rounds})`, `tours → (${rounds})`)}</text>
            </g>
          )}
        </svg>

        {step >= 4 && (
          <div className={s.controls}>
            <button type="button" onClick={advance} disabled={unhappyCount === 0}>{tr("Step", "Pas")}</button>
            <button type="button" onClick={() => setPlaying((p) => !p)} disabled={!playing && unhappyCount === 0}>{playing ? "Pause" : tr("Play", "Lecture")}</button>
            <button type="button" onClick={() => reset()}>{tr("Reset", "Réinitialiser")}</button>
            {final && (
              <label style={{ display: "flex", gap: 8, alignItems: "center", flex: "1 1 200px" }}>
                {tr("threshold", "seuil")}
                <input
                  type="range" min={0} max={0.9} step={0.05} value={threshold}
                  onChange={(e) => setThreshold(+e.target.value)}
                  aria-label={tr("How many neighbours must be alike", "Part de voisins semblables requise")}
                />
                <span>{Math.round(threshold * 100)}%</span>
              </label>
            )}
          </div>
        )}
      </div>
    </Figure>
  );
}

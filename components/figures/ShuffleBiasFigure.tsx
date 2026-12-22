"use client";

import { useEffect, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { mulberry32 } from "@/lib/random";

/*
 * Lesson 12 — Shuffle bias. Inspired by Mike Bostock's "Visualizing Algorithms" (bost.ocks.org/mike/algorithms).
 *
 *   1  an n × n matrix: before → after            4  diverging colours: more vs less than expected
 *   2  one shuffle = one cell per column           5  a broken shuffle next to a correct one
 *   3  20,000 shuffles, raw counts                 6  legend and notes (final)
 */
export const SHUFFLE_STEPS = 6;

const VIEW = { x: 0, y: 0, width: 480, height: 268 };
const N = 12; // array length
const C = 14; // cell size → 168 × 168 matrix
const SIZE = N * C;
const OY = 36;
const TRIALS = 20000;
const SATURATE = 0.25; // a bias of ±25% gets full colour

const ORDER = Array.from({ length: N }, (_, i) => i); // 0, 1, …, 11

type Shuffle = (a: number[], rand: () => number) => number[];

/** Correct: walk backwards, swap each slot with a random slot at or before it. */
const fisherYates: Shuffle = (a, rand) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Broken (but common): sort with a random comparator. The result depends on the browser's sort. */
const randomSort: Shuffle = (a, rand) => a.sort(() => rand() - 0.5);

/** counts[before][after]: how often the element that started at `before` ended at `after`. */
function tally(shuffle: Shuffle, trials: number, seed: number) {
  const rand = mulberry32(seed);
  const counts = Array.from({ length: N }, () => new Array<number>(N).fill(0));
  for (let t = 0; t < trials; t++) {
    const a = shuffle([...ORDER], rand);
    a.forEach((before, after) => counts[before][after]++);
  }
  return counts;
}

/** Same seed, same counts: the figures of a page (and the pictures of this lesson elsewhere) share one run of each. */
const runs = new Map<Shuffle, number[][]>();
function run(shuffle: Shuffle) {
  const counts = runs.get(shuffle) ?? tally(shuffle, TRIALS, 1);
  runs.set(shuffle, counts);
  return counts;
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Before → after",
  2: "Step 2 · One shuffle",
  3: "Step 3 · 20,000 shuffles",
  4: "Step 4 · Above or below expected",
  5: "Step 5 · A broken shuffle",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Avant → après",
  2: "Étape 2 · Un mélange",
  3: "Étape 3 · 20 000 mélanges",
  4: "Étape 4 · Au-dessus ou en dessous de l'attendu",
  5: "Étape 5 · Un mélange défectueux",
};

function Matrix({
  ox, title, counts, mode, single, lang,
}: {
  ox: number; title: string; counts: number[][] | null; mode: "raw" | "bias" | "none"; single: number[] | null; lang: Lang;
}) {
  const expected = TRIALS / N;
  const max = counts ? Math.max(...counts.flat()) : 1;
  return (
    <g>
      <text className={`${s.text} ${s.mid}`} x={ox + SIZE / 2} y={OY - 12}>{title}</text>
      {Array.from({ length: N }, (_, before) =>
        Array.from({ length: N }, (_, after) => {
          const x = ox + before * C; // column = where it started
          const y = OY + after * C;  // row    = where it ended
          const n = counts?.[before][after] ?? 0;
          const bias = n / expected - 1; // 0 = exactly as often as a fair shuffle would
          return (
            <g key={`${before},${after}`}>
              <rect className={s.cell} x={x} y={y} width={C} height={C} />
              {mode === "raw" && <rect className={s.dot} x={x} y={y} width={C} height={C} fillOpacity={(0.85 * n) / max} />}
              {mode === "bias" && counts && bias !== 0 && (
                <rect
                  className={bias > 0 ? s.pos : s.neg}
                  x={x} y={y} width={C} height={C}
                  fillOpacity={Math.min(Math.abs(bias) / SATURATE, 1) * 0.9}
                />
              )}
              {single && single[after] === before && <rect className={s.ring} x={x + 1.5} y={y + 1.5} width={C - 3} height={C - 3} rx={2} />}
            </g>
          );
        }),
      )}
      <text className={s.small} x={ox} y={OY + SIZE + 12}>{lang === "fr" ? "position avant →" : "position before →"}</text>
      <text className={s.small} x={ox - 6} y={OY} transform={`rotate(-90 ${ox - 6} ${OY})`} textAnchor="end">{lang === "fr" ? "← après" : "← after"}</text>
    </g>
  );
}

export default function ShuffleBiasFigure({ step = SHUFFLE_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= SHUFFLE_STEPS;
  // Computed after mount, in *your* browser: the broken shuffle's bias depends on its sort algorithm.
  const [fy, setFy] = useState<number[][] | null>(null);
  const [rs, setRs] = useState<number[][] | null>(null);

  useEffect(() => {
    if (step < 3) return;
    // each run in a task of its own, once the page has been painted: together they would hold it up
    const timers = [setTimeout(() => setFy(run(fisherYates)))];
    if (step >= 5) timers.push(setTimeout(() => setRs(run(randomSort))));
    return () => timers.forEach(clearTimeout);
  }, [step]);

  const single = step === 2 ? fisherYates([...ORDER], mulberry32(7)) : null;
  const two = step >= 5;
  const origins = two ? [64, VIEW.width - 64 - SIZE + 8] : [(VIEW.width - SIZE) / 2];
  const mode = step <= 2 ? "none" : step === 3 ? "raw" : "bias";

  return (
    <Figure
      title={final ? tr("Shuffle Bias", "Biais de mélange") : TITLES[step]}
      label={final ? tr("Where each element ends up after 20,000 shuffles: Fisher–Yates is uniform, sorting with a random comparator shows strong bias.", "Où finit chaque élément après 20 000 mélanges : Fisher–Yates est uniforme, trier avec un comparateur aléatoire montre un fort biais.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 2 && <Grid {...VIEW} step={14} />}
          <Matrix lang={lang} ox={origins[0]} title="Fisher–Yates" counts={step >= 3 ? fy : null} mode={mode} single={single} />
          {two && <Matrix lang={lang} ox={origins[1]} title="sort(() => random − 0.5)" counts={rs} mode="bias" single={null} />}
          {step >= 3 && !fy && <text className={`${s.text} ${s.mid}`} x={240} y={OY + SIZE / 2}>{tr("shuffling…", "mélange…")}</text>}

          {final && (
            <g transform={`translate(${origins[0]} ${OY + SIZE + 26})`}>
              <rect className={s.neg} width={10} height={10} fillOpacity={0.9} />
              <text className={s.small} x={14} y={8}>{tr("25% less often", "25 % moins souvent")}</text>
              <rect className={s.cell} x={104} width={10} height={10} />
              <text className={s.small} x={118} y={8}>{tr("as expected", "comme attendu")}</text>
              <rect className={s.pos} x={192} width={10} height={10} fillOpacity={0.9} />
              <text className={s.small} x={206} y={8}>{tr("25% more often", "25 % plus souvent")}</text>
              <text className={s.small} x={0} y={26}>{tr(`${TRIALS.toLocaleString("en")} shuffles of ${N} items each, run in your browser with a seeded random generator`, `${TRIALS.toLocaleString("fr")} mélanges de ${N} éléments, exécutés dans votre navigateur avec un générateur aléatoire à graine`)}</text>
            </g>
          )}
        </svg>
      </div>
    </Figure>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { USER_KEYS, bucketCounts, charSum, fnv1a } from "@/lib/hash";

/*
 * Lesson 08 — Hash buckets. Inspired by Sam Rose's "Hashing" (samwho.dev/hashing).
 *
 *   1  a 4×4 grid of 16 buckets, numbered        4  a slider replays the insertions
 *   2  hash one key, pick its bucket              5  a second hash function side by side
 *   3  hash all 160 keys, shade by count          6  play button, final polish
 */
export const HASH_STEPS = 6;

const VIEW = { x: 0, y: 0, width: 480, height: 212 };
const BUCKETS = 16;
const COLS = 4;
const CELL = 28;
const GAP = 4;
const SIZE = COLS * CELL + (COLS - 1) * GAP; // 124
const OY = 40;

/** Bucket index → top-left corner of its cell. Row-major: 0 1 2 3 / 4 5 6 7 / … */
const cellAt = (ox: number, i: number) => ({
  x: ox + (i % COLS) * (CELL + GAP),
  y: OY + Math.floor(i / COLS) * (CELL + GAP),
});

type Panel = { title: string; hash: (k: string) => number; formula: (k: string) => string };
const PANELS: Panel[] = [
  { title: "character sum", hash: charSum, formula: (k) => `sum = ${charSum(k)} → ${charSum(k)} mod 16 = ${charSum(k) % 16}` },
  { title: "FNV-1a", hash: (k) => fnv1a(k), formula: (k) => `fnv1a = ${fnv1a(k)} → mod 16 = ${fnv1a(k) % 16}` },
];

function Bucket({
  ox, oy, counts, max, current, showIndex, showCounts, formula, title, lang,
}: {
  ox: number; oy: number; counts: number[] | null; max: number; current: number | null;
  showIndex: boolean; showCounts: boolean; formula: string | null; title: string; lang: Lang;
}) {
  const stats = counts && counts.some(Boolean)
    ? lang === "fr" ? `plus rempli ${Math.max(...counts)} · moins rempli ${Math.min(...counts)}` : `fullest ${Math.max(...counts)} · emptiest ${Math.min(...counts)}`
    : null;
  return (
    <g>
      <text className={`${s.text} ${s.mid}`} x={ox + SIZE / 2} y={oy - 12}>{title}</text>
      {Array.from({ length: BUCKETS }, (_, i) => {
        const { x, y } = cellAt(ox, i);
        const n = counts?.[i] ?? 0;
        return (
          <g key={i}>
            <rect className={s.cell} x={x} y={y} width={CELL} height={CELL} rx={3} />
            {/* the fill: same shape on top, opacity proportional to how full the bucket is */}
            {n > 0 && <rect className={s.dot} x={x} y={y} width={CELL} height={CELL} rx={3} fillOpacity={0.1 + 0.75 * (n / max)} />}
            {i === current && <rect className={s.ring} x={x - 2} y={y - 2} width={CELL + 4} height={CELL + 4} rx={5} />}
            {showIndex && <text className={s.small} x={x + 3} y={y + 9}>{i}</text>}
            {showCounts && n > 0 && <text className={s.count} x={x + CELL / 2} y={y + CELL / 2 + 3}>{n}</text>}
          </g>
        );
      })}
      {formula && <text className={`${s.text} ${s.mid}`} x={ox + SIZE / 2} y={OY + SIZE + 20}>{formula}</text>}
      {stats && <text className={`${s.small} ${s.mid}`} x={ox + SIZE / 2} y={OY + SIZE + 36}>{stats}</text>}
    </g>
  );
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Sixteen buckets",
  2: "Step 2 · One key, one bucket",
  3: "Step 3 · 160 keys",
  4: "Step 4 · Replay the insertions",
  5: "Step 5 · A better hash",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Seize compartiments",
  2: "Étape 2 · Une clé, un compartiment",
  3: "Étape 3 · 160 clés",
  4: "Étape 4 · Rejouer les insertions",
  5: "Étape 5 · Un meilleur hachage",
};

export default function HashBucketsFigure({ step = HASH_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= HASH_STEPS;
  const N = USER_KEYS.length;
  const [n, setN] = useState(N);
  const [playing, setPlaying] = useState(false);

  // Play: add one key every 60 ms until all are in. The interval is cleared on pause/unmount.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setN((v) => {
        if (v >= N) { setPlaying(false); return v; }
        return v + 1;
      });
    }, 60);
    return () => clearInterval(id);
  }, [playing, N]);

  const panels = step >= 5 ? PANELS : PANELS.slice(0, 1);
  const keys = step >= 4 ? USER_KEYS.slice(0, n) : step >= 3 ? USER_KEYS : [];
  const currentKey = step === 2 ? "user-42" : step >= 4 && n > 0 ? USER_KEYS[n - 1] : null;

  const counts = useMemo(() => panels.map((p) => bucketCounts(keys, p.hash, BUCKETS)), [panels, keys]);
  const max = Math.max(1, ...counts.flat());
  const origins = panels.length === 1 ? [(VIEW.width - SIZE) / 2] : [72, VIEW.width - 72 - SIZE];

  return (
    <Figure
      title={final ? tr("Hash Buckets", "Compartiments de hachage") : TITLES[step]}
      label={final ? tr("160 keys like user-1 hashed into 16 buckets: a character-sum hash piles them into a few buckets, FNV-1a spreads them evenly.", "160 clés comme user-1 réparties dans 16 compartiments : la somme des caractères les entasse dans quelques-uns, FNV-1a les répartit uniformément.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && <Grid {...VIEW} />}
          {panels.map((p, k) => (
            <Bucket
              key={p.title}
              ox={origins[k]}
              oy={OY}
              title={p.title === "character sum" ? tr("character sum", "somme des caractères") : p.title}
              lang={lang}
              counts={step >= 3 ? counts[k] : null}
              max={max}
              current={currentKey ? p.hash(currentKey) % BUCKETS : null}
              showIndex={step <= 2}
              showCounts={step >= 3}
              formula={currentKey ? tr(p.formula(currentKey), p.formula(currentKey).replace("sum =", "somme =")) : null}
            />
          ))}
        </svg>
        {step >= 4 && (
          <div className={s.controls}>
            {final && (
              <button type="button" onClick={() => { if (n >= N) setN(0); setPlaying((v) => !v); }}>
                {playing ? "Pause" : n >= N ? tr("Replay", "Rejouer") : tr("Play", "Lecture")}
              </button>
            )}
            <input
              type="range" min={0} max={N} value={n}
              onChange={(e) => { setPlaying(false); setN(+e.target.value); }}
              aria-label={tr("Number of keys inserted", "Nombre de clés insérées")}
            />
            <span>{n} {tr("keys", "clés")}{currentKey ? <> · {tr("last", "dernière")} <code>{currentKey}</code></> : null}</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { mulberry32 } from "@/lib/random";

/*
 * Lesson 13 — Reservoir sampling. Inspired by Sam Rose's tr("Reservoir Sampling", "Échantillonnage par réservoir") (samwho.dev/reservoir-sampling).
 *
 *   1  a stream of 20 cards, an empty reservoir of 4     4  step through, or play
 *   2  the first 4 cards always go in                     5  10,000 runs: every card ≈ 20%
 *   3  card 5: keep with probability 4/5                  6  final
 */
export const RESERVOIR_STEPS = 6;

const VIEW = { x: 0, y: 16, width: 480, height: 248 };
const N = 20; // cards in the stream
const K = 4; // reservoir size
const CARD = { w: 16, h: 22 };
const SX = 31; // first card's left edge
const SDX = 22; // card spacing: 19 × 22 + 16 = 434 wide, 31 … 465
const SY = 40;
const SLOT = { w: 36, h: 48, gap: 12 };
const SLOTS_X = (VIEW.width - (K * SLOT.w + (K - 1) * SLOT.gap)) / 2; // 150
const SLOT_Y = 96;
const CHART = { base: 250, h: 50 }; // bars grow up from y = 250
const RUNS = 10000;

type Event = { card: number; roll: number; slot: number | null };

/** Algorithm R, replayed from the start up to card n. Cheap enough to recompute every time. */
function simulate(n: number, seed: number) {
  const rand = mulberry32(seed);
  const slots: number[] = [];
  let last: Event | null = null;
  for (let c = 1; c <= n; c++) {
    if (c <= K) {
      slots.push(c); // the first k cards always fill the reservoir
      last = { card: c, roll: -1, slot: c - 1 };
    } else {
      const j = Math.floor(rand() * c); // uniform in 0 … c − 1
      last = { card: c, roll: j, slot: j < K ? j : null }; // j < k happens with probability k / c
      if (j < K) slots[j] = c;
    }
  }
  return { slots, last };
}

/** How often each card ends up in the final reservoir, over many runs. */
function histogram(runs: number) {
  const counts = new Array<number>(N + 1).fill(0);
  for (let r = 0; r < runs; r++) for (const c of simulate(N, r + 1).slots) counts[c]++;
  return counts.slice(1).map((n) => n / runs);
}

const cardX = (c: number) => SX + (c - 1) * SDX;
const slotX = (i: number) => SLOTS_X + i * (SLOT.w + SLOT.gap);

function explain(e: Event | null, lang: Lang) {
  if (!e) return "";
  const fr = lang === "fr";
  if (e.roll < 0) return fr ? `carte ${e.card} : une des ${K} premières, elle entre toujours` : `card ${e.card}: one of the first ${K}, so it always goes in`;
  const p = Math.round((K / e.card) * 100);
  const head = fr
    ? `carte ${e.card} : gardée avec une probabilité ${K}/${e.card} = ${p} % · tirage ${e.roll} (parmi 0–${e.card - 1})`
    : `card ${e.card}: keep with probability ${K}/${e.card} = ${p}% · rolled ${e.roll} (of 0–${e.card - 1})`;
  if (e.slot !== null) return `${head} → ${fr ? "remplace la case" : "replaces slot"} ${e.slot}`;
  return `${head} → ${e.roll} ≥ ${K}, ${fr ? "ignorée" : "skip"}`;
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Stream and reservoir",
  2: "Step 2 · The first four",
  3: "Step 3 · Keep with probability k / n",
  4: "Step 4 · Step through the stream",
  5: "Step 5 · Is it fair?",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Le flux et le réservoir",
  2: "Étape 2 · Les quatre premières",
  3: "Étape 3 · Garder avec une probabilité k / n",
  4: "Étape 4 · Avancer dans le flux",
  5: "Étape 5 · Est-ce équitable ?",
};

export default function ReservoirFigure({ step = RESERVOIR_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= RESERVOIR_STEPS;
  // cards processed so far: step 2 shows the reservoir just filled, step 3 the first real decision
  const [n, setN] = useState(step === 2 ? K : step === 3 ? K + 1 : 0);
  const [seed, setSeed] = useState(3);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setN((v) => (v >= N ? (setPlaying(false), v) : v + 1)), 700);
    return () => clearInterval(id);
  }, [playing]);

  const { slots, last } = simulate(n, seed);
  const hist = useMemo(() => (step >= 5 ? histogram(RUNS) : null), [step]);
  const inReservoir = new Set(slots);

  return (
    <Figure
      title={final ? tr("Reservoir Sampling", "Échantillonnage par réservoir") : TITLES[step]}
      label={final ? tr("Cards stream past a reservoir of four slots; card n replaces a random slot with probability 4/n, so after 20 cards every card had the same 20% chance to be kept.", "Des cartes défilent devant un réservoir de quatre cases ; la carte n remplace une case au hasard avec une probabilité 4/n, si bien qu'après 20 cartes chacune a eu la même chance de 20 % d'être gardée.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 1 && <Grid {...VIEW} />}
          <text className={s.text} x={SX} y={SY - 8}>{tr("stream (cards arrive left to right)", "flux (les cartes arrivent de gauche à droite)")}</text>

          {/* the stream */}
          {Array.from({ length: N }, (_, i) => {
            const c = i + 1;
            const seen = c <= n;
            const kept = inReservoir.has(c);
            return (
              <g key={c} opacity={seen && !kept ? 0.35 : 1}>
                <rect className={seen && kept ? s.cellOn : s.cell} x={cardX(c)} y={SY} width={CARD.w} height={CARD.h} rx={3} />
                <text className={s.count} x={cardX(c) + CARD.w / 2} y={SY + 14}>{c}</text>
                {c === last?.card && <rect className={s.ring} x={cardX(c) - 2} y={SY - 2} width={CARD.w + 4} height={CARD.h + 4} rx={5} />}
              </g>
            );
          })}

          {/* the reservoir */}
          <text className={`${s.text} ${s.mid}`} x={240} y={SLOT_Y - 8}>{`${tr("reservoir", "réservoir")} · k = ${K}`}</text>
          {Array.from({ length: K }, (_, i) => (
            <g key={i}>
              <rect className={`${s.plate} ${s.opaque}`} x={slotX(i)} y={SLOT_Y} width={SLOT.w} height={SLOT.h} rx={6} />
              {slots[i] !== undefined && (
                // keyed by card number: a new card remounts the text, replaying the pop-in animation
                <text key={slots[i]} className={`${s.name} ${s.mid} ${s.popIn}`} x={slotX(i) + SLOT.w / 2} y={SLOT_Y + 29}>{slots[i]}</text>
              )}
              {last && last.slot === i && <rect className={s.ring} x={slotX(i) - 2} y={SLOT_Y - 2} width={SLOT.w + 4} height={SLOT.h + 4} rx={8} />}
              <text className={`${s.small} ${s.mid}`} x={slotX(i) + SLOT.w / 2} y={SLOT_Y + SLOT.h + 11}>{`${tr("slot", "case")} ${i}`}</text>
            </g>
          ))}
          <text className={`${s.text} ${s.mid}`} x={240} y={SLOT_Y + SLOT.h + 30}>{explain(last, lang)}</text>

          {/* fairness: how often each card was kept, over 10,000 runs */}
          {hist && (
            <g>
              {hist.map((p, i) => {
                const h = (p / 0.4) * CHART.h; // 40% would fill the chart
                return <rect key={i} className={s.dot} x={cardX(i + 1) + 2} y={CHART.base - h} width={CARD.w - 4} height={h} fillOpacity={0.55} />;
              })}
              <path className={s.control} d={`M${SX - 4} ${CHART.base - ((K / N) / 0.4) * CHART.h}H${cardX(N) + CARD.w + 4}`} />
              <path className={s.leader} d={`M${SX - 4} ${CHART.base}H${cardX(N) + CARD.w + 4}`} />
              <text className={s.small} x={SX} y={CHART.base + 12}>{tr(`chance each card was kept, ${RUNS.toLocaleString("en")} runs · dashed line = k / n = ${K}/${N} = 20%`, `chance de chaque carte d'être gardée, ${RUNS.toLocaleString("fr")} tirages · pointillés = k / n = ${K}/${N} = 20 %`)}</text>
            </g>
          )}
        </svg>

        {step >= 4 && (
          <div className={s.controls}>
            <button type="button" onClick={() => setN((v) => Math.min(N, v + 1))} disabled={n >= N}>{tr("Next card", "Carte suivante")}</button>
            <button type="button" onClick={() => { if (n >= N) setN(0); setPlaying((p) => !p); }}>{playing ? "Pause" : tr("Play", "Lecture")}</button>
            <button type="button" onClick={() => { setPlaying(false); setN(0); setSeed((v) => v + 1); }}>{tr("New run", "Nouveau tirage")}</button>
            <span>{tr(`${n} of ${N} cards`, `${n} cartes sur ${N}`)}</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import { mulberry32 } from "@/lib/random";

/*
 * Lesson 13 — Reservoir sampling. Inspired by Sam Rose's "Reservoir Sampling" (samwho.dev/reservoir-sampling).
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

function explain(e: Event | null) {
  if (!e) return "";
  if (e.roll < 0) return `card ${e.card}: one of the first ${K}, so it always goes in`;
  const p = Math.round((K / e.card) * 100);
  return e.slot !== null
    ? `card ${e.card}: keep with probability ${K}/${e.card} = ${p}% · rolled ${e.roll} (of 0–${e.card - 1}) → replaces slot ${e.slot}`
    : `card ${e.card}: keep with probability ${K}/${e.card} = ${p}% · rolled ${e.roll} (of 0–${e.card - 1}) → ${e.roll} ≥ ${K}, skip`;
}

const TITLES: Record<number, string> = {
  1: "Step 1 · Stream and reservoir",
  2: "Step 2 · The first four",
  3: "Step 3 · Keep with probability k / n",
  4: "Step 4 · Step through the stream",
  5: "Step 5 · Is it fair?",
};

export default function ReservoirFigure({ step = RESERVOIR_STEPS }: { step?: number }) {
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
      title={final ? "Reservoir Sampling" : TITLES[step]}
      label={final ? "Cards stream past a reservoir of four slots; card n replaces a random slot with probability 4/n, so after 20 cards every card had the same 20% chance to be kept." : `Reservoir sampling figure, ${TITLES[step]}`}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 1 && <Grid {...VIEW} />}
          <text className={s.text} x={SX} y={SY - 8}>stream (cards arrive left to right)</text>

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
          <text className={`${s.text} ${s.mid}`} x={240} y={SLOT_Y - 8}>{`reservoir · k = ${K}`}</text>
          {Array.from({ length: K }, (_, i) => (
            <g key={i}>
              <rect className={`${s.plate} ${s.opaque}`} x={slotX(i)} y={SLOT_Y} width={SLOT.w} height={SLOT.h} rx={6} />
              {slots[i] !== undefined && (
                // keyed by card number: a new card remounts the text, replaying the pop-in animation
                <text key={slots[i]} className={`${s.name} ${s.mid} ${s.popIn}`} x={slotX(i) + SLOT.w / 2} y={SLOT_Y + 29}>{slots[i]}</text>
              )}
              {last && last.slot === i && <rect className={s.ring} x={slotX(i) - 2} y={SLOT_Y - 2} width={SLOT.w + 4} height={SLOT.h + 4} rx={8} />}
              <text className={`${s.small} ${s.mid}`} x={slotX(i) + SLOT.w / 2} y={SLOT_Y + SLOT.h + 11}>{`slot ${i}`}</text>
            </g>
          ))}
          <text className={`${s.text} ${s.mid}`} x={240} y={SLOT_Y + SLOT.h + 30}>{explain(last)}</text>

          {/* fairness: how often each card was kept, over 10,000 runs */}
          {hist && (
            <g>
              {hist.map((p, i) => {
                const h = (p / 0.4) * CHART.h; // 40% would fill the chart
                return <rect key={i} className={s.dot} x={cardX(i + 1) + 2} y={CHART.base - h} width={CARD.w - 4} height={h} fillOpacity={0.55} />;
              })}
              <path className={s.control} d={`M${SX - 4} ${CHART.base - ((K / N) / 0.4) * CHART.h}H${cardX(N) + CARD.w + 4}`} />
              <path className={s.leader} d={`M${SX - 4} ${CHART.base}H${cardX(N) + CARD.w + 4}`} />
              <text className={s.small} x={SX} y={CHART.base + 12}>{`chance each card was kept, ${RUNS.toLocaleString("en")} runs · dashed line = k / n = ${K}/${N} = 20%`}</text>
            </g>
          )}
        </svg>

        {step >= 4 && (
          <div className={s.controls}>
            <button type="button" onClick={() => setN((v) => Math.min(N, v + 1))} disabled={n >= N}>Next card</button>
            <button type="button" onClick={() => { if (n >= N) setN(0); setPlaying((p) => !p); }}>{playing ? "Pause" : "Play"}</button>
            <button type="button" onClick={() => { setPlaying(false); setN(0); setSeed((v) => v + 1); }}>New run</button>
            <span>{n} of {N} cards</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

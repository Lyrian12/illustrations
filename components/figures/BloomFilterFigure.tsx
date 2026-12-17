"use client";

import { useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import { fmix32, fnv1a } from "@/lib/hash";

/*
 * Lesson 09 — Bloom filter. Inspired by Sam Rose's "Bloom Filters" (samwho.dev/bloom-filters).
 *
 *   1  a row of 32 bits                     4  type a word: live preview, Add button
 *   2  one word → three bit positions        5  membership: "maybe" vs "definitely not"
 *   3  three words added, bits set           6  fill ratio and false-positive rate (final)
 */
export const BLOOM_STEPS = 6;

const VIEW = { x: 0, y: 30, width: 480, height: 122 };
const M = 32; // bits
const SEEDS = [0x9e3779b1, 0x85ebca6b, 0xc2b2ae35]; // k = 3 hash functions = FNV-1a with 3 seeds
const X0 = 34;
const DX = 13.5; // 32 bits × 13.5 = 418.5 wide, centred in 480
const BIT_Y = 64;
const R = 5;
const WORD = { x: 240, y: 120 };

const bitX = (i: number) => X0 + i * DX;
/** k = 3 positions: seeded FNV-1a, mixed with fmix32 so the low bits (what `% 32` keeps) are independent. */
export const positions = (word: string) => SEEDS.map((seed) => fmix32(fnv1a(word, seed)) % M);

const TITLES: Record<number, string> = {
  1: "Step 1 · 32 bits",
  2: "Step 2 · Three hashes, three bits",
  3: "Step 3 · Adding sets bits",
  4: "Step 4 · Type to preview",
  5: "Step 5 · Maybe, or definitely not",
};

export default function BloomFilterFigure({ step = BLOOM_STEPS }: { step?: number }) {
  const final = step >= BLOOM_STEPS;
  const [items, setItems] = useState<string[]>(step >= 3 ? ["apple", "banana", "cherry"] : []);
  const [draft, setDraft] = useState(step === 2 ? "apple" : "grape");

  const bits = new Array<boolean>(M).fill(false);
  for (const w of items) for (const p of positions(w)) bits[p] = true;

  const word = step === 2 || step >= 4 ? draft.trim().toLowerCase() : "";
  const preview = word ? positions(word) : [];
  const maybe = preview.length > 0 && preview.every((p) => bits[p]);
  const setCount = bits.filter(Boolean).length;
  const fill = setCount / M;

  let status = "";
  if (step === 2 && word) status = `h₁ = ${preview[0]} · h₂ = ${preview[1]} · h₃ = ${preview[2]}`;
  else if (step === 3) status = `${items.length} words added · ${setCount} of ${M} bits set`;
  else if (step === 4 && word) status = `“${word}” → bits ${preview.join(", ")}`;
  else if (step >= 5 && word) {
    status = items.includes(word)
      ? `“${word}” was added — every bit is set`
      : maybe
        ? `“${word}” might be in the set — all 3 bits are set (false positive)`
        : `“${word}” is definitely not in the set — a bit is 0`;
  }

  const add = () => {
    if (word && !items.includes(word)) setItems((v) => [...v, word]);
  };

  return (
    <Figure
      title={final ? "Bloom Filter" : TITLES[step]}
      label={final ? "A 32-bit Bloom filter: each word sets three bits; a word whose bits are all set might be in the set, one with any unset bit is definitely not." : `Bloom filter figure, ${TITLES[step]}`}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && <Grid {...VIEW} />}

          {/* bit indices every 4 bits, so positions are easy to read off */}
          {Array.from({ length: M / 4 }, (_, k) => (
            <text key={k} className={`${s.small} ${s.mid}`} x={bitX(k * 4)} y={BIT_Y - 12}>{k * 4}</text>
          ))}

          {/* leaders from the word up to its three bits (drawn first, under the bits) */}
          {word &&
            preview.map((p, i) => (
              <path key={`l${i}`} className={s.control} d={`M${WORD.x} ${WORD.y - 12}L${bitX(p)} ${BIT_Y + R + 4}`} />
            ))}

          {/* the bits */}
          {bits.map((on, i) => (
            <circle key={i} className={`${s.bit} ${on ? s.bitOn : ""}`} cx={bitX(i)} cy={BIT_Y} r={R} />
          ))}

          {/* rings around the previewed positions */}
          {preview.map((p, i) => (
            <circle key={`r${i}`} className={s.ring} cx={bitX(p)} cy={BIT_Y} r={R + 3.5} />
          ))}

          {word && <text className={`${s.name} ${s.mid}`} x={WORD.x} y={WORD.y}>{word}</text>}
          {status && <text className={`${s.text} ${s.mid}`} x={WORD.x} y={WORD.y + 22}>{status}</text>}
          {final && (
            <text className={`${s.small}`} x={X0 - R} y={BIT_Y + 28}>
              {`${setCount}/${M} bits set · false-positive rate ≈ (${fill.toFixed(2)})³ = ${(fill ** 3 * 100).toFixed(1)}%`}
            </text>
          )}
        </svg>

        {step >= 4 && (
          <form className={s.controls} onSubmit={(e) => { e.preventDefault(); add(); }}>
            <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Word to check or add" maxLength={24} />
            <button type="submit" disabled={!word || items.includes(word)}>Add</button>
            {final && <button type="button" onClick={() => setItems([])}>Clear</button>}
            <span>added: {items.length ? items.join(", ") : "nothing yet"}</span>
          </form>
        )}
      </div>
    </Figure>
  );
}

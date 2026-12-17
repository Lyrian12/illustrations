"use client";

import { useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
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

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · 32 bits",
  2: "Step 2 · Three hashes, three bits",
  3: "Step 3 · Adding sets bits",
  4: "Step 4 · Type to preview",
  5: "Step 5 · Maybe, or definitely not",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · 32 bits",
  2: "Étape 2 · Trois hachages, trois bits",
  3: "Étape 3 · Ajouter met des bits à 1",
  4: "Étape 4 · Taper pour prévisualiser",
  5: "Étape 5 · Peut-être, ou sûrement pas",
};

export default function BloomFilterFigure({ step = BLOOM_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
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
  else if (step === 3) status = tr(`${items.length} words added · ${setCount} of ${M} bits set`, `${items.length} mots ajoutés · ${setCount} bits à 1 sur ${M}`);
  else if (step === 4 && word) status = `“${word}” → bits ${preview.join(", ")}`;
  else if (step >= 5 && word) {
    status = items.includes(word)
      ? tr(`“${word}” was added — every bit is set`, `« ${word} » a été ajouté — tous ses bits sont à 1`)
      : maybe
        ? tr(`“${word}” might be in the set — all 3 bits are set (false positive)`, `« ${word} » est peut-être dans l'ensemble — ses 3 bits sont à 1 (faux positif)`)
        : tr(`“${word}” is definitely not in the set — a bit is 0`, `« ${word} » n'est sûrement pas dans l'ensemble — un bit est à 0`);
  }

  const add = () => {
    if (word && !items.includes(word)) setItems((v) => [...v, word]);
  };

  return (
    <Figure
      title={final ? tr("Bloom Filter", "Filtre de Bloom") : TITLES[step]}
      label={final ? tr("A 32-bit Bloom filter: each word sets three bits; a word whose bits are all set might be in the set, one with any unset bit is definitely not.", "Un filtre de Bloom de 32 bits : chaque mot met trois bits à 1 ; un mot dont tous les bits sont à 1 est peut-être dans l'ensemble, un mot avec un bit à 0 n'y est sûrement pas.") : TITLES[step]}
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
              {tr(`${setCount}/${M} bits set · false-positive rate ≈ (${fill.toFixed(2)})³ = ${(fill ** 3 * 100).toFixed(1)}%`, `${setCount}/${M} bits à 1 · taux de faux positifs ≈ (${fill.toFixed(2)})³ = ${(fill ** 3 * 100).toFixed(1)} %`)}
            </text>
          )}
        </svg>

        {step >= 4 && (
          <form className={s.controls} onSubmit={(e) => { e.preventDefault(); add(); }}>
            <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={tr("Word to check or add", "Mot à tester ou à ajouter")} maxLength={24} />
            <button type="submit" disabled={!word || items.includes(word)}>{tr("Add", "Ajouter")}</button>
            {final && <button type="button" onClick={() => setItems([])}>{tr("Clear", "Vider")}</button>}
            <span>{tr("added:", "ajoutés :")} {items.length ? items.join(", ") : tr("nothing yet", "rien pour l'instant")}</span>
          </form>
        )}
      </div>
    </Figure>
  );
}

"use client";

import { useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { clamp } from "@/lib/geometry";

/*
 * Lesson 16 — Image kernels. Inspired by Victor Powell's "Image Kernels explained visually" (setosa.io/ev/image-kernels).
 *
 *   1  a 16 × 16 grayscale image as rects          4  the whole output image
 *   2  a 3 × 3 kernel                              5  hover any output pixel to see its sum
 *   3  one output pixel: a weighted sum of nine     6  kernel presets (final)
 */
export const KERNEL_STEPS = 6;

const VIEW = { x: 0, y: 14, width: 480, height: 186 };
const N = 16;
const C = 9; // pixel size → 144 × 144
const IN = { x: 24, y: 36 };
const OUT = { x: 312, y: 36 };
const KC = 22; // kernel cell
const KX = (VIEW.width - 3 * KC) / 2; // 207
const KY = IN.y + (N * C - 3 * KC) / 2; // vertically centred on the images

/** A small procedural picture: a soft gradient, a bright disc and a mid-grey bar. */
const IMAGE: number[][] = Array.from({ length: N }, (_, y) =>
  Array.from({ length: N }, (_, x) => {
    if (Math.hypot(x - 5.5, y - 7) < 4.2) return 230;
    if (x >= 11 && x <= 12 && y >= 2 && y <= 13) return 150;
    return 30 + x * 5 + y * 3;
  }),
);

const PRESETS = {
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  blur: [1, 2, 1, 2, 4, 2, 1, 2, 1].map((v) => v / 16),
  outline: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
  emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2],
  "top sobel": [1, 2, 1, 0, 0, 0, -1, -2, -1],
  identity: [0, 0, 0, 0, 1, 0, 0, 0, 0],
} as const;
type Preset = keyof typeof PRESETS;
const PRESET_FR: Record<Preset, string> = { sharpen: "netteté", blur: "flou", outline: "contour", emboss: "relief", "top sobel": "sobel haut", identity: "identité" };

/** Pixel at (x, y), with out-of-range coordinates clamped to the nearest edge pixel. */
const px = (x: number, y: number) => IMAGE[clamp(y, 0, N - 1)][clamp(x, 0, N - 1)];

/** Convolution at one pixel: the nine neighbours, each times its kernel weight, summed. */
function convolveAt(k: readonly number[], x: number, y: number) {
  const terms: { v: number; w: number }[] = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) terms.push({ v: px(x + i - 1, y + j - 1), w: k[j * 3 + i] });
  const sum = terms.reduce((a, t) => a + t.v * t.w, 0);
  return { terms, sum, value: clamp(Math.round(sum), 0, 255) };
}

const grey = (v: number) => `rgb(${v} ${v} ${v})`;
const fmtW = (w: number) => (Number.isInteger(w) ? `${w}` : `${Math.round(w * 16)}/16`);

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · An image is a grid of numbers",
  2: "Step 2 · A kernel",
  3: "Step 3 · One output pixel",
  4: "Step 4 · The whole image",
  5: "Step 5 · Hover to see the sum",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Une image est une grille de nombres",
  2: "Étape 2 · Un noyau",
  3: "Étape 3 · Un pixel de sortie",
  4: "Étape 4 · L'image entière",
  5: "Étape 5 · Survoler pour voir la somme",
};

export default function KernelFigure({ step = KERNEL_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= KERNEL_STEPS;
  const [preset, setPreset] = useState<Preset>("sharpen");
  const [focus, setFocus] = useState({ x: 5, y: 3 }); // the disc's top edge: the sum overshoots 255
  const k = PRESETS[preset];
  const showKernel = step >= 2;
  const showFocus = step >= 3;
  const f = convolveAt(k, focus.x, focus.y);

  return (
    <Figure
      title={final ? tr("Image Kernels", "Noyaux d'image") : TITLES[step]}
      label={final ? tr("A 16 by 16 grayscale image, a 3 by 3 kernel, and the filtered output; each output pixel is the sum of its nine input neighbours times the kernel weights.", "Une image en niveaux de gris de 16 sur 16, un noyau de 3 sur 3 et le résultat filtré ; chaque pixel de sortie est la somme de ses neuf voisins d'entrée multipliés par les poids du noyau.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 1 && <Grid {...VIEW} />}

          {/* input image: one rect per pixel, filled with its own grey (data, not a theme colour) */}
          <text className={s.text} x={IN.x} y={IN.y - 8}>{tr("input", "entrée")}</text>
          {IMAGE.map((row, y) =>
            row.map((v, x) => <rect key={`${x},${y}`} x={IN.x + x * C} y={IN.y + y * C} width={C} height={C} fill={grey(v)} />),
          )}
          {showFocus && (
            <rect className={s.ring} x={IN.x + (focus.x - 1) * C} y={IN.y + (focus.y - 1) * C} width={3 * C} height={3 * C} />
          )}

          {/* the kernel */}
          {showKernel && (
            <g>
              <text className={`${s.text} ${s.mid}`} x={KX + 1.5 * KC} y={KY - 8}>{`${tr("kernel", "noyau")} · ${lang === "fr" ? PRESET_FR[preset] : preset}`}</text>
              {k.map((w, i) => (
                <g key={i}>
                  <rect className={s.cell} x={KX + (i % 3) * KC} y={KY + Math.floor(i / 3) * KC} width={KC} height={KC} />
                  <text className={s.count} x={KX + (i % 3) * KC + KC / 2} y={KY + Math.floor(i / 3) * KC + KC / 2 + 3}>{fmtW(w)}</text>
                </g>
              ))}
              <text className={`${s.name} ${s.mid}`} x={KX - 18} y={KY + 1.5 * KC + 4}>∗</text>
              <text className={`${s.name} ${s.mid}`} x={KX + 3 * KC + 18} y={KY + 1.5 * KC + 4}>=</text>
            </g>
          )}

          {/* output image */}
          {step >= 3 && <text className={s.text} x={OUT.x} y={OUT.y - 8}>{tr("output", "sortie")}</text>}
          {step === 3 && (
            <g>
              <rect className={s.cell} x={OUT.x} y={OUT.y} width={N * C} height={N * C} />
              <rect x={OUT.x + focus.x * C} y={OUT.y + focus.y * C} width={C} height={C} fill={grey(f.value)} />
            </g>
          )}
          {step >= 4 &&
            IMAGE.map((row, y) =>
              row.map((_, x) => (
                <rect
                  key={`o${x},${y}`}
                  x={OUT.x + x * C}
                  y={OUT.y + y * C}
                  width={C}
                  height={C}
                  fill={grey(convolveAt(k, x, y).value)}
                  onPointerEnter={step >= 5 ? () => setFocus({ x, y }) : undefined}
                  onPointerDown={step >= 5 ? () => setFocus({ x, y }) : undefined}
                />
              )),
            )}
          {showFocus && <rect className={s.ring} x={OUT.x + focus.x * C - 1} y={OUT.y + focus.y * C - 1} width={C + 2} height={C + 2} />}
        </svg>

        {showFocus && (
          <p className={s.controls} style={{ display: "block", lineHeight: "18px" }}>
            {`pixel (${focus.x}, ${focus.y}): `}
            {f.terms.map((t, i) => `${i ? " + " : ""}${t.v}×${fmtW(t.w)}`).join("")}
            {` = ${Math.round(f.sum * 10) / 10}`}
            {f.sum !== f.value ? tr(` → clamped to ${f.value}`, ` → borné à ${f.value}`) : ""}
          </p>
        )}
        {final && (
          <div className={s.controls}>
            {(Object.keys(PRESETS) as Preset[]).map((p) => (
              <button key={p} type="button" aria-pressed={p === preset} onClick={() => setPreset(p)} style={p === preset ? { borderColor: "var(--blue)" } : undefined}>
                {lang === "fr" ? PRESET_FR[p] : p}
              </button>
            ))}
          </div>
        )}
      </div>
    </Figure>
  );
}

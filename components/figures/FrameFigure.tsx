"use client";

import { useState, type ReactNode } from "react";
import Figure from "./Figure";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 20. The construction of the landing page itself, with the real numbers from globals.css
 * ("Frame", "Hero", "Explanation", "Install", "Footer").
 *
 *   1  anatomy of one band at 1440px: viewport, gutter, rails, frame-pad, content
 *   2  the same, with a slider: the gutter is max(page-inset, (W − 1080) / 2)
 *   3  a ring on a crossing, zoomed to the pixel: bottom −4px (1px too high) vs −5px (centred)
 *   4  the bands: nav | hero | explanation | install | footer, at 1440px
 *   —  final: the bands with a width slider (the 860px and 640px breakpoints)
 *
 * Horizontally everything is to scale (k = 440 / W units per CSS pixel). Vertically the bands are a
 * diagram, not a screenshot: their heights are fixed so the figure stays readable at any width.
 */

const CONTENT = 1080;
const NAV = 64;

function frameAt(W: number) {
  const narrow = W <= 640; // @media (max-width: 640px) { --page-inset: 12px; --frame-pad: 16px; }
  const inset = narrow ? 12 : 24;
  const pad = narrow ? 16 : 24;
  const gutter = Math.max(inset, (W - CONTENT) / 2);
  return { inset, pad, gutter };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A dimension line with end ticks and its value above it. */
function Dim({ x1, x2, y, label, below = false }: { x1: number; x2: number; y: number; label: string; below?: boolean }) {
  if (x2 - x1 < 1) return null;
  return (
    <g>
      <path className={s.leader} d={`M${x1} ${y}H${x2}M${x1} ${y - 3}V${y + 3}M${x2} ${y - 3}V${y + 3}`} />
      <text className={`${s.small} ${s.mid}`} x={(x1 + x2) / 2} y={below ? y + 10 : y - 4}>{label}</text>
    </g>
  );
}

/** Steps 1–2: one band, seen from the front, cut horizontally. */
function Anatomy({ W, tr }: { W: number; tr: (en: string, fr: string) => string }) {
  const { inset, pad, gutter: g } = frameAt(W);
  const k = 440 / W;
  const X = (px: number) => 20 + px * k;
  const inner = W - 2 * g - 2 * pad;
  return (
    <svg className={s.svg} viewBox="0 0 480 160" aria-hidden="true">
      <rect className={s.sheet} x={X(0)} y={34} width={W * k} height={70} />
      {/* the content: what text and drawings may occupy */}
      <rect x={X(g + pad)} y={50} width={inner * k} height={38} style={{ fill: "color-mix(in oklab, var(--figure-accent) 12%, transparent)" }} />
      {/* frame-pad: dashed, a guide, not a line you see on the page */}
      <path className={s.guide} d={`M${X(g + pad)} 34V104M${X(W - g - pad)} 34V104`} />
      {/* the rails */}
      <path className={s.line} d={`M${X(g)} 34V104M${X(W - g)} 34V104`} />
      <text className={`${s.small}`} x={X(g) + 3} y={44}>rail</text>
      <text className={`${s.small}`} x={X(W - g) - 3} y={44} textAnchor="end">rail</text>
      <text className={`${s.small} ${s.mid}`} x={X(W / 2)} y={72}>{tr("content", "contenu")}</text>

      <Dim x1={X(0)} x2={X(g)} y={24} label={`${r1(g)}`} />
      <Dim x1={X(g)} x2={X(W - g)} y={24} label={`${r1(W - 2 * g)} ${tr("between the rails", "entre les rails")}`} />
      <Dim x1={X(W - g)} x2={X(W)} y={24} label={`${r1(g)}`} />
      <Dim x1={X(g)} x2={X(g + pad)} y={112} label={`${pad}`} below />
      <Dim x1={X(g + pad)} x2={X(W - g - pad)} y={112} label={`${r1(inner)}`} below />
      <Dim x1={X(W - g - pad)} x2={X(W - g)} y={112} label={`${pad}`} below />

      <text className={`${s.text} ${s.mid}`} x={240} y={150}>
        {`gutter = max(${inset}, (${W} − 1080) / 2) = ${r1(g)}px`}
      </text>
    </svg>
  );
}

/** Step 3: a 12 × 12 px patch around a crossing, one CSS pixel = 13 units. */
function Crossing({ ox, bottom, ok, tr }: { ox: number; bottom: number; ok: boolean; tr: (en: string, fr: string) => string }) {
  const P = 13;
  const N = 12;
  const oy = 20;
  const px = (n: number) => ox + n * P;
  const py = (n: number) => oy + n * P;
  // the padding box ends at row 6: the 1px rule (a border) fills row 6 → 7, the 1px rail fills column 5 → 6
  const EDGE = 6;
  const RAIL = 5;
  // the ring's box is 9px tall and its bottom edge is `-bottom` px below the padding edge
  const ringBottom = EDGE - bottom;
  const cy = ringBottom - 4.5;
  const cx = RAIL + 0.5;
  const grid = [];
  for (let i = 0; i <= N; i++) grid.push(`M${px(i)} ${py(0)}V${py(N)}M${px(0)} ${py(i)}H${px(N)}`);
  const ink = { fill: "color-mix(in oklab, var(--figure-line) 45%, transparent)" };
  return (
    <g>
      <rect x={px(RAIL)} y={py(0)} width={P} height={N * P} style={ink} />
      <rect x={px(0)} y={py(EDGE)} width={N * P} height={P} style={ink} />
      {/* the ring: 9px box, 1px border, so the stroke's centre line has a radius of 4px */}
      <circle cx={px(cx)} cy={py(cy)} r={4 * P} style={{ fill: "var(--figure-surface)", stroke: "var(--text-primary)", strokeWidth: P }} />
      <path className={s.grid} d={grid.join("")} />
      {/* the centre of the rule, and the centre of the ring */}
      <path className={s.control} d={`M${px(0)} ${py(EDGE + 0.5)}H${px(N)}`} />
      <circle className={s.controlDot} cx={px(cx)} cy={py(cy)} r={3} />
      <text className={`${s.text} ${s.mid}`} x={px(N / 2)} y={py(N) + 18}>{`bottom: ${bottom}px`}</text>
      <text className={`${s.small} ${s.mid}`} x={px(N / 2)} y={py(N) + 31}>
        {ok ? tr("ring centred on the rule", "anneau centré sur la règle") : tr("ring centre 1px above the rule", "centre de l'anneau 1px au-dessus")}
      </text>
    </g>
  );
}

/** Step 4 and the final figure: the page's bands. */
function Bands({ W, tr }: { W: number; tr: (en: string, fr: string) => string }) {
  const { pad, gutter: g } = frameAt(W);
  const k = 440 / W;
  const X = (px: number) => 20 + px * k;
  const L = X(g);
  const R = X(W - g);
  const iL = X(g + pad);
  const iR = X(W - g - pad);
  const iw = iR - iL;
  const cx = (L + R) / 2;
  const wide = W > 860; // @media (max-width: 860px): hero 4 → 2 columns, steps 2 → 1 column
  const showLabels = L - 20 > 46;

  const out: ReactNode[] = [];
  const rules: { y: number; strong?: boolean }[] = [];
  const bandLabel = (txt: string, y: number) =>
    showLabels && out.push(<text key={`l${txt}`} className={s.small} x={L - 4} y={y} textAnchor="end">{txt}</text>);
  const bar = (key: string, x: number, y: number, w: number, h: number, faint = false) =>
    out.push(<rect key={key} x={x} y={y} width={Math.max(w, 0)} height={h} rx={h / 2} style={{ fill: `color-mix(in oklab, var(--text-primary) ${faint ? 18 : 55}%, transparent)` }} />);
  const box = (key: string, x: number, y: number, w: number, h: number) =>
    out.push(<rect key={key} className={s.plate} x={x} y={y} width={Math.max(w, 0)} height={h} rx={1.5} />);

  let y = 10;
  // ── nav: 64px, the logo left, the controls right
  bandLabel(`nav ${NAV}`, y + 14);
  bar("logo", iL, y + 9, Math.min(34, iw * 0.3), 6);
  [18, 9, 14].reduce((right, w, i) => {
    box(`btn${i}`, right - w, y + 8, w, 8);
    return right - w - 3;
  }, iR);
  y += 24;
  rules.push({ y });

  // ── hero: 120 above, the title, the sub, 72, the four slots, 96 below
  bandLabel("hero 120", y + 12);
  y += 16;
  const tw = Math.min(iw * 0.7, 190);
  bar("t1", cx - tw / 2, y, tw, 6);
  bar("t2", cx - tw * 0.35, y + 9, tw * 0.7, 6);
  y += 21;
  const sw = Math.min(iw * 0.6, 140);
  bar("s1", cx - sw / 2, y, sw, 3, true);
  bar("s2", cx - sw * 0.4, y + 5, sw * 0.8, 3, true);
  y += 18;
  const cols = wide ? 4 : 2;
  const gap = 16 * k;
  const cw = (iw - (cols - 1) * gap) / cols;
  const ch = wide ? 30 : 22;
  for (let i = 0; i < 4; i++) box(`slot${i}`, iL + (i % cols) * (cw + gap), y + Math.floor(i / cols) * (ch + 4), cw, ch);
  y += (4 / cols) * ch + (4 / cols - 1) * 4 + 14;
  bandLabel("96", y - 4);
  rules.push({ y });

  // ── explanation: three steps; text | visual, flipped on the second
  for (let i = 0; i < 3; i++) {
    const top = y;
    if (i === 0) bandLabel(`${tr("steps", "étapes")} 96`, top + 12);
    if (i > 0) out.push(<path key={`sep${i}`} className={s.guide} d={`M${L} ${top}H${R}`} />);
    if (wide) {
      const flip = i % 2 === 1;
      const textL = flip ? cx : L;
      const visL = flip ? L : cx;
      out.push(<path key={`col${i}`} className={s.guide} d={`M${cx} ${top}V${top + 46}`} />);
      const tx = textL + 2 * pad * k;
      const tW = cx - L - 4 * pad * k;
      bar(`st${i}`, tx, top + 13, Math.min(tW * 0.7, 80), 5);
      [0, 1, 2].forEach((j) => bar(`sb${i}${j}`, tx, top + 23 + j * 5, Math.min(tW, 95) * (j === 2 ? 0.6 : 1), 2.5, true));
      box(`sv${i}`, visL + pad * k, top + 8, cx - L - 2 * pad * k, 30);
      y += 46;
    } else {
      bar(`st${i}`, iL, top + 10, Math.min(iw * 0.6, 90), 5);
      [0, 1].forEach((j) => bar(`sb${i}${j}`, iL, top + 20 + j * 5, Math.min(iw, 110) * (j ? 0.6 : 1), 2.5, true));
      box(`sv${i}`, iL, top + 32, iw, 26);
      y += 64;
    }
  }
  rules.push({ y });

  // ── install: 120 above and below, title, sentence, the command
  bandLabel(tr("command", "commande"), y + 12); // on two lines: "commande 120" would run past the sheet
  bandLabel("120", y + 21);
  const kt = Math.min(iw * 0.55, 130);
  bar("kt", cx - kt / 2, y + 14, kt, 6);
  bar("kb", cx - kt * 0.45, y + 25, kt * 0.9, 3, true);
  const cmd = Math.min(iw, 640 * k);
  box("cmd", cx - cmd / 2, y + 35, cmd, 10);
  y += 58;
  rules.push({ y, strong: true });

  // ── footer: the strong rule, then the word as wide as the content
  bandLabel("footer 72", y + 12);
  const wh = Math.min((iw * 15) / 65.2, 40);
  out.push(<rect key="word" x={iL} y={y + 12} width={iw} height={wh} rx={2} style={{ fill: "color-mix(in oklab, var(--text-primary) 9%, transparent)" }} />);
  out.push(<text key="wordt" className={`${s.small} ${s.mid}`} x={cx} y={y + 12 + wh / 2 + 3}>Illustration</text>);
  y += 12 + wh + 12;
  const bottom = y;

  return (
    <svg className={s.svg} viewBox={`0 0 480 ${bottom + 24}`} aria-hidden="true">
      <rect className={s.sheet} x={X(0)} y={10} width={W * k} height={bottom - 10} />
      {out}
      {/* rails, full height: through the nav and down to the end of the page */}
      <path className={s.leader} d={`M${L} 10V${bottom}M${R} 10V${bottom}`} />
      {rules.map((r) => (
        <g key={r.y}>
          <path className={s.leader} style={r.strong ? { stroke: "var(--text-primary)" } : { opacity: 0.6 }} d={`M${X(0)} ${r.y}H${X(W)}`} />
          {[L, R].map((x) => (
            <circle key={x} cx={x} cy={r.y} r={2.4} style={{ fill: "var(--figure-surface)", stroke: "var(--text-primary)", strokeWidth: 0.75 }} />
          ))}
        </g>
      ))}
      <text className={`${s.text} ${s.mid}`} x={240} y={bottom + 16}>
        {`${W}px · gutter ${r1(g)} · frame-pad ${pad} · ${wide ? tr("4 slots, 2 columns", "4 cases, 2 colonnes") : tr("2 × 2 slots, 1 column", "2 × 2 cases, 1 colonne")}`}
      </text>
    </svg>
  );
}

/** Numbered like the steps of the lesson: the third figure sits in step 4, the fourth in step 6. */
const TITLES: Record<number, { en: string; fr: string }> = {
  1: { en: "Step 1 · One band, cut across", fr: "Étape 1 · Une bande, en coupe" },
  2: { en: "Step 2 · A gutter that adapts", fr: "Étape 2 · Une gouttière qui s'adapte" },
  3: { en: "Step 4 · A ring on a crossing, to the pixel", fr: "Étape 4 · Un anneau sur un croisement, au pixel près" },
  4: { en: "Step 6 · The bands", fr: "Étape 6 · Les bandes" },
};

export default function FrameFigure({ step, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const [W, setW] = useState(1440);
  const slider = step === 2 || step === undefined;
  const width = slider ? W : 1440;
  const title = step ? tr(TITLES[step].en, TITLES[step].fr) : tr("The landing page frame", "Le cadre du landing page");

  return (
    <Figure title={title} label={title}>
      <div className={s.canvas}>
        {(step === 1 || step === 2) && <Anatomy W={width} tr={tr} />}
        {step === 3 && (
          <svg className={s.svg} viewBox="0 0 480 220" aria-hidden="true">
            <Crossing ox={42} bottom={-4} ok={false} tr={tr} />
            <Crossing ox={282} bottom={-5} ok tr={tr} />
          </svg>
        )}
        {(step === 4 || step === undefined) && <Bands W={width} tr={tr} />}
        {slider && (
          <div className={s.controls}>
            <input type="range" min={360} max={1920} step={10} value={W} onChange={(e) => setW(+e.target.value)} aria-label={tr("Viewport width", "Largeur de la fenêtre")} />
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{W}px</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

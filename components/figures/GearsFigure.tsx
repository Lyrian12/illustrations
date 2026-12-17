import type { CSSProperties } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";
import { polar, round, type Pt } from "@/lib/geometry";

/*
 * Lesson 11 — Gears. Inspired by Bartosz Ciechanowski's tr("Gears", "Engrenages") (ciechanow.ski/gears).
 *
 *   1  two pitch circles that touch          4  the second gear, meshed (half-pitch offset)
 *   2  one tooth from four polar points       5  rotation in the right ratio
 *   3  a whole gear: the tooth, twelve times  6  markers and labels (final)
 */
export const GEAR_STEPS = 6;

const VIEW = { x: 0, y: 0, width: 480, height: 200 };
const MODULE = 6; // tooth size: pitch radius = module × teeth / 2
const T1 = 4; // seconds per turn of the small gear

type Gear = { z: number; c: Pt; r: number; ra: number; rr: number; offset: number };
function gear(z: number, c: Pt, offset = 0): Gear {
  const r = (MODULE * z) / 2; // pitch radius — where the gears "roll" on each other
  return { z, c, r, ra: r + MODULE, rr: r - 1.25 * MODULE, offset };
}
const G1 = gear(12, { x: 150, y: 100 });
// Centres are r1 + r2 apart so the pitch circles touch. Rotate gear 2 by half a tooth pitch so a
// *gap* faces gear 1's tooth at the contact point (angle π), instead of tooth against tooth.
const G2 = gear(24, { x: 150 + 36 + 72, y: 100 }, 180 / 24);

/** Angles (fractions of one tooth pitch) of the tooth outline, measured from the tooth's centre line. */
const ROOT_HALF = 0.27; // half-width of a tooth at its root
const TIP_HALF = 0.12; // half-width at its tip — narrower, so the flanks slope

const pt = (p: Pt) => `${round(p.x, 2)} ${round(p.y, 2)}`;

/** The four points of tooth k: root, tip, tip, root (clockwise, since SVG's y points down). */
function toothPoints(g: Gear, k: number) {
  const p = (2 * Math.PI) / g.z;
  const a = k * p;
  return [
    polar(g.rr, a - ROOT_HALF * p),
    polar(g.ra, a - TIP_HALF * p),
    polar(g.ra, a + TIP_HALF * p),
    polar(g.rr, a + ROOT_HALF * p),
  ];
}

/** Outline of the whole gear: per tooth, flank up, arc across the tip, flank down, arc along the root. */
function gearPath(g: Gear, teeth = g.z) {
  let d = `M${pt(toothPoints(g, 0)[0])}`;
  for (let k = 0; k < teeth; k++) {
    const [, t1, t2, r2] = toothPoints(g, k); // the first root point is where we already are
    const next = toothPoints(g, (k + 1) % g.z)[0];
    d += `L${pt(t1)}A${g.ra} ${g.ra} 0 0 1 ${pt(t2)}L${pt(r2)}`;
    if (teeth === g.z) d += `A${g.rr} ${g.rr} 0 0 1 ${pt(next)}`;
  }
  return teeth === g.z ? `${d}Z` : d;
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Pitch circles",
  2: "Step 2 · One tooth",
  3: "Step 3 · A whole gear",
  4: "Step 4 · Meshing",
  5: "Step 5 · Turning in ratio",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Cercles primitifs",
  2: "Étape 2 · Une dent",
  3: "Étape 3 · Une roue entière",
  4: "Étape 4 · L'engrènement",
  5: "Étape 5 · Tourner dans le bon rapport",
};

function GearShape({ g, spin, cw, marker }: { g: Gear; spin: boolean; cw: boolean; marker: boolean }) {
  const period = (T1 * g.z) / G1.z; // more teeth → slower: 12 teeth 4 s, 24 teeth 8 s
  return (
    <g transform={`translate(${g.c.x} ${g.c.y}) rotate(${g.offset})`}>
      <g className={`${s.spin} ${spin ? (cw ? s.spinCw : s.spinCcw) : ""}`} style={{ "--period": `${period}s` } as CSSProperties}>
        <path className={s.gear} d={gearPath(g)} />
        <circle className={s.cell} r={g.rr * 0.35} />
        <circle className={s.dot} r={2} />
        {marker && <circle className={s.accentDot} cx={g.r - 8} cy={0} r={3} />}
      </g>
    </g>
  );
}

export default function GearsFigure({ step = GEAR_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= GEAR_STEPS;
  const t = `${s.text} ${final ? "" : s.nohalo}`;

  return (
    <Figure
      title={final ? tr("Gears", "Engrenages") : TITLES[step]}
      label={final ? tr("A 12-tooth gear drives a 24-tooth gear: the small one turns twice for every turn of the large one, in the opposite direction.", "Une roue de 12 dents entraîne une roue de 24 dents : la petite fait deux tours pour un tour de la grande, en sens inverse.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && <Grid {...VIEW} step={12} />}

          {/* step 1–2: pitch circles, and their radii */}
          {step <= 2 &&
            [G1, G2].map((g, i) => (
              <g key={i}>
                <circle className={s.guide} cx={g.c.x} cy={g.c.y} r={g.r} />
                <circle className={s.dot} cx={g.c.x} cy={g.c.y} r={2} />
                {step === 1 && (
                  <>
                    <path className={s.control} d={`M${g.c.x} ${g.c.y}V${g.c.y - g.r}`} />
                    <text className={`${t}`} x={g.c.x + 4} y={g.c.y - g.r / 2}>{`r = ${g.r}`}</text>
                  </>
                )}
              </g>
            ))}

          {/* step 2: root and tip circles, and one tooth from its four points */}
          {step === 2 && (
            <g transform={`translate(${G1.c.x} ${G1.c.y})`}>
              <circle className={s.guide} r={G1.ra} />
              <circle className={s.guide} r={G1.rr} />
              <path className={s.line} d={gearPath(G1, 1)} />
              {toothPoints(G1, 0).map((p, i) => (
                <circle key={i} className={s.controlDot} cx={p.x} cy={p.y} r={1.8} />
              ))}
            </g>
          )}

          {step >= 3 && <GearShape g={G1} spin={step >= 5} cw marker={final} />}
          {step >= 4 && <GearShape g={G2} spin={step >= 5} cw={false} marker={final} />}

          {step === 1 && (
            <text className={`${t} ${s.mid}`} x={G1.c.x + G1.r} y={G1.c.y + 92}>
              {tr("centres 36 + 72 = 108 apart: the circles touch", "centres à 36 + 72 = 108 : les cercles se touchent")}
            </text>
          )}

          {final && (
            <g>
              <text className={s.name} x={352} y={74}>{tr("12 teeth · 4 s a turn", "12 dents · 4 s par tour")}</text>
              <text className={s.name} x={352} y={94}>{tr("24 teeth · 8 s a turn", "24 dents · 8 s par tour")}</text>
              <text className={s.text} x={352} y={118}>{tr("ratio 2 : 1", "rapport 2 : 1")}</text>
              <text className={s.text} x={352} y={134}>{tr("same speed at the rim", "même vitesse au bord")}</text>
            </g>
          )}
        </svg>
      </div>
    </Figure>
  );
}

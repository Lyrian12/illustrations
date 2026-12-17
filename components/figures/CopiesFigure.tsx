import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 04. Steps:
 *   1  root + first generation, straight lines
 *   2  S-curves, with their control points shown
 *   3  the whole tree, static
 *   4  edges draw themselves (pathLength + dashoffset), one wave per generation
 *   5  nodes pop, tree fades, root stays (final)
 */
export const COPIES_STEPS = 5;

const VIEW = { x: 0, y: 6, width: 480, height: 170 };
const ROOT = { x: 40, y: 88 };
const STEP_X = 100;
const BANDS: [number, number][] = [
  [56, 120], // gen 1: 2 nodes
  [32, 144], // gen 2: 4
  [18, 158], // gen 3: 8
  [12, 164], // gen 4: 16
];
const WAVE = ["a", "b", "c", "d"] as const;
const RADIUS = [2.5, 2.5, 2.5, 2];

type Pt = { x: number; y: number };

/** Spread 2^(g+1) nodes evenly across generation g's band. */
function generation(g: number): Pt[] {
  const count = 2 ** (g + 1);
  const [top, bottom] = BANDS[g];
  const gap = (bottom - top) / (count - 1);
  return Array.from({ length: count }, (_, i) => ({ x: ROOT.x + STEP_X * (g + 1), y: top + i * gap }));
}

/** S-curve with horizontal tangents: both control points sit at the x midpoint. */
const curve = (a: Pt, b: Pt) => {
  const mid = (a.x + b.x) / 2;
  return `M${a.x} ${a.y}C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;
};

const GENS = BANDS.map((_, g) => generation(g));
const EDGES = GENS.flatMap((nodes, g) => {
  const parents = g === 0 ? [ROOT] : GENS[g - 1];
  return nodes.map((child, i) => ({ from: parents[i >> 1], to: child, g }));
});

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · Root and first copies",
  2: "Step 2 · Curves, not lines",
  3: "Step 3 · Sixteen copies",
  4: "Step 4 · Drawing in waves",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · La racine et les premières copies",
  2: "Étape 2 · Des courbes, pas des lignes",
  3: "Étape 3 · Seize copies",
  4: "Étape 4 · Dessiner par vagues",
};

export default function CopiesFigure({ step = COPIES_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= COPIES_STEPS;
  const animated = step >= 4;
  const edges = step <= 2 ? EDGES.filter((e) => e.g === 0) : EDGES;
  const gens = step <= 2 ? GENS.slice(0, 1) : GENS;

  return (
    <Figure
      title={final ? tr("Copies Spreading", "Copies qui se propagent") : TITLES[step]}
      label={final ? tr("The first dot is still there after sixteen copies.", "Le premier point est toujours là après seize copies.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && <Grid {...VIEW} step={20} />}

          <g className={final ? s.tree : undefined}>
            {edges.map((e, i) =>
              step === 1 ? (
                <path key={i} className={s.line} d={`M${e.from.x} ${e.from.y}L${e.to.x} ${e.to.y}`} />
              ) : (
                <path
                  key={i}
                  className={`${s.line} ${animated ? `${s.edge} ${s[WAVE[e.g]]}` : ""}`}
                  d={curve(e.from, e.to)}
                  pathLength={1}
                />
              ),
            )}

            {gens.flatMap((nodes, g) =>
              nodes.map((n, i) => (
                <circle
                  key={`${g}-${i}`}
                  className={`${s.dot} ${final ? `${s.node} ${s[WAVE[g]]}` : ""}`}
                  cx={n.x}
                  cy={n.y}
                  r={RADIUS[g]}
                />
              )),
            )}
          </g>

          {/* step 2: show where the Bézier control points sit */}
          {step === 2 &&
            edges.map((e, i) => {
              const mid = (e.from.x + e.to.x) / 2;
              return (
                <g key={`c${i}`}>
                  <path className={s.control} d={`M${e.from.x} ${e.from.y}H${mid}M${e.to.x} ${e.to.y}H${mid}`} />
                  <circle className={s.controlDot} cx={mid} cy={e.from.y} r={1.5} />
                  <circle className={s.controlDot} cx={mid} cy={e.to.y} r={1.5} />
                </g>
              );
            })}

          {/* the root lives outside the fading group, so it never disappears */}
          <circle className={s.dot} cx={ROOT.x} cy={ROOT.y} r={3.5} />
        </svg>

        {final && (
          <div className={s.labels} aria-hidden="true">
            <span>{tr("One person learns it", "Une personne l'apprend")}</span>
            <span>{tr("Everyone after them", "Tous ceux qui suivent")}</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

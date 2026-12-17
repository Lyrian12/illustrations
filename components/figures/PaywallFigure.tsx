import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 03. `step` lets the lesson render the figure at each stage of
 * construction; with no step you get the finished figure.
 *
 *   1  viewBox + grid            5  one dot moving (flow)
 *   2  lane guide + label        6  eight dots, negative delays
 *   3  the wall                  7  some dots blocked → the paywall
 *   4  a still frame of dots     8  second lane, reduced motion, halos (final)
 */
export const PAYWALL_STEPS = 8;

const VIEW = { x: 0, y: 6, width: 480, height: 122 };
const START = 24;
const END = 456;
const WALL = (START + END) / 2; // 240
const DOTS = 8;
const R = 3;

const PAYWALL_PASSES = [false, false, true, false, false, false, true, false]; // 2 of 8 = one in four
const ALL_PASS = Array<boolean>(DOTS).fill(true);
const PAYWALL_STILL = [40, 88, 136, 184, 224, 352];
const FREE_STILL = Array.from({ length: DOTS }, (_, i) => 40 + i * 56);

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · The canvas",
  2: "Step 2 · A lane and its label",
  3: "Step 3 · The wall",
  4: "Step 4 · A still frame",
  5: "Step 5 · One dot moving",
  6: "Step 6 · Eight dots, one per second",
  7: "Step 7 · Blocked at the wall",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Le canevas",
  2: "Étape 2 · Un couloir et son libellé",
  3: "Étape 3 · Le mur",
  4: "Étape 4 · Une image fixe",
  5: "Étape 5 · Un point en mouvement",
  6: "Étape 6 · Huit points, un par seconde",
  7: "Étape 7 · Bloqués au mur",
};

type LaneProps = {
  label: string;
  y: number;
  step: number;
  passes: boolean[];
  still: number[];
  wall: "solid" | "open";
};

function Lane({ label, y, step, passes, still, wall }: LaneProps) {
  const lane = y + 20;
  const final = step >= 8;
  const dots = step === 5 ? passes.slice(0, 1) : passes;

  return (
    <g>
      {step >= 2 && (
        <>
          <text className={`${s.text} ${final ? "" : s.nohalo}`} x={START} y={y}>{label}</text>
          <path className={s.guide} d={`M${START} ${lane}H${END}`} />
        </>
      )}

      {step >= 3 && (
        <path
          className={wall === "solid" ? s.line : s.guide}
          style={wall === "solid" ? { strokeWidth: 2 } : undefined}
          d={`M${WALL} ${lane - 14}V${lane + 14}`}
        />
      )}

      {/* step 4 shows the still frame on its own, regardless of motion settings */}
      {step === 4 && still.map((x) => <circle key={x} className={s.dot} cx={x} cy={lane} r={R} />)}

      {step >= 5 && (
        <g className={s.moving}>
          {dots.map((ok, i) => (
            <circle
              key={i}
              className={`${s.dot} ${ok ? s.flow : s.blocked}`}
              style={{ animationDelay: `${-i}s` }}
              cx={START}
              cy={lane}
              r={R}
            />
          ))}
        </g>
      )}

      {final && (
        <g className={s.still}>
          {still.map((x) => <circle key={x} className={s.dot} cx={x} cy={lane} r={R} />)}
        </g>
      )}
    </g>
  );
}

export default function PaywallFigure({ step = PAYWALL_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= PAYWALL_STEPS;
  const passes = step >= 7 ? PAYWALL_PASSES : ALL_PASS;

  return (
    <Figure
      title={final ? tr("Paywall and Free", "Payant et gratuit") : TITLES[step]}
      label={final ? tr("Behind the wall, one in four gets through.", "Derrière le mur, un sur quatre passe.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <svg
          className={s.svg}
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
          fill="none"
          aria-hidden="true"
        >
          {!final && <Grid {...VIEW} />}
          <Lane label={tr("Behind a paywall", "Derrière un paywall")} y={20} step={step} passes={passes} still={PAYWALL_STILL} wall="solid" />
          {final && <Lane label={tr("Free to read", "Libre d'accès")} y={84} step={step} passes={ALL_PASS} still={FREE_STILL} wall="open" />}
        </svg>
      </div>
    </Figure>
  );
}

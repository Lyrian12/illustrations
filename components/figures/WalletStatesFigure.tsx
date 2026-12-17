import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 05. A static schematic built from five primitives:
 *   plate · chip · ink · focus · sheet
 * Steps:
 *   1  one expanded card, primitives only
 *   2  all four states in a row
 *   3  focus: what each state acts on
 *   4  arrows and labels (final)
 */
export const WALLET_STEPS = 4;

const VIEW = { x: 0, y: 26, width: 560, height: 140 };

function Collapsed({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <rect className={s.plate} x={x} y={64} width={64} height={40} rx={9} />
      <rect className={s.chip} x={x + 7} y={71} width={8} height={8} rx={2} />
      <rect className={s.ink} x={x + 8} y={85} width={22} height={4} rx={2} />
      <rect className={s.ink} x={x + 8} y={93} width={16} height={3} rx={1.5} />
      <text className={s.name} x={x + 32} y={130} textAnchor="middle">{name}</text>
    </g>
  );
}

function Expanded({ x, name, editing = false }: { x: number; name: string; editing?: boolean }) {
  return (
    <g>
      <rect className={s.plate} x={x} y={56} width={88} height={56} rx={9} />
      <rect className={s.chip} x={x + 7} y={63} width={8} height={8} rx={2} />
      <rect className={s.chip} x={x + 51} y={63} width={30} height={9} rx={4.5} />
      {editing && <rect className={s.focus} x={x + 5} y={91} width={34} height={8} rx={2} />}
      <rect className={s.ink} x={x + 8} y={93} width={28} height={4} rx={2} />
      <rect className={s.ink} x={x + 8} y={101} width={20} height={3} rx={1.5} />
      <rect className={editing ? s.focus : s.chip} x={x + 51} y={95} width={30} height={10} rx={5} />
      <text className={s.name} x={x + 44} y={130} textAnchor="middle">{name}</text>
    </g>
  );
}

function Picker({ x, focus }: { x: number; focus: boolean }) {
  return (
    <g>
      <rect className={s.sheet} x={x} y={34} width={88} height={16} rx={8} />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} className={focus && i === 4 ? s.focus : s.chip} cx={x + 12.5 + i * 9} cy={42} r={3} />
      ))}
    </g>
  );
}

function Arrow({ from, to, y, label, below = false }: { from: number; to: number; y: number; label: string; below?: boolean }) {
  const dir = Math.sign(to - from);
  return (
    <g>
      <path className={s.leader} d={`M${from} ${y}H${to}`} />
      <path className={s.leader} d={`M${to - 5 * dir} ${y - 3}L${to} ${y}L${to - 5 * dir} ${y + 3}`} />
      <text className={s.spec} x={(from + to) / 2} y={below ? y + 13 : y - 7} textAnchor="middle">{label}</text>
    </g>
  );
}

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · One card, five primitives",
  2: "Step 2 · Four states in a row",
  3: "Step 3 · Focus",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Une carte, cinq primitives",
  2: "Étape 2 · Quatre états à la suite",
  3: "Étape 3 · Le focus",
};

export default function WalletStatesFigure({ step = WALLET_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= WALLET_STEPS;
  const focus = step >= 3;

  return (
    <Figure
      title={final ? tr("Wallet States", "États du portefeuille") : TITLES[step]}
      label={
        final
          ? tr("Four states of the wallet in a row: collapsed, expanded, customize and edit nickname. Tap opens it, customize shows the colour picker, edit focuses the name and done returns to customize. Save closes it back to collapsed.", "Quatre états du portefeuille à la suite : replié, déplié, personnaliser et modifier le surnom. Toucher l'ouvre, personnaliser affiche le sélecteur de couleur, modifier met le nom en focus et terminé revient à personnaliser. Enregistrer le referme.")
          : TITLES[step]
      }
    >
      <svg className={s.walletSvg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} aria-hidden="true">
        {!final && <Grid {...VIEW} step={16} />}

        {step === 1 ? (
          <Expanded x={136} name={tr("expanded", "déplié")} />
        ) : (
          <>
            <Collapsed x={24} name={tr("collapsed", "replié")} />
            <Expanded x={136} name={tr("expanded", "déplié")} />
            <g>
              <Picker x={284} focus={focus} />
              <Expanded x={284} name={tr("customize", "personnaliser")} />
            </g>
            <Expanded x={440} name={tr("edit nickname", "modifier le surnom")} editing={focus} />
          </>
        )}

        {final && (
          <>
            <Arrow from={94} to={130} y={84} label={tr("tap", "toucher")} />
            <Arrow from={230} to={278} y={84} label={tr("customize", "personnaliser")} />
            <Arrow from={378} to={434} y={76} label={tr("edit", "modifier")} />
            <Arrow from={434} to={378} y={92} label={tr("done", "terminé")} below />
            <path className={s.leader} d="M328 138V160H56V138" />
            <path className={s.leader} d="M53 143L56 138L59 143" />
            <text className={s.spec} x={192} y={153} textAnchor="middle">{tr("save", "enregistrer")}</text>
          </>
        )}
      </svg>
    </Figure>
  );
}

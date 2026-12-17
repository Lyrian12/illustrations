import Figure from "./Figure";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/** Lesson 01: the MDX pipeline as a row of stages, drawn with the same primitives as Wallet States. */
const STAGES = [
  { name: "page.mdx", spec: "text" },
  { name: "mdast", spec: "remark" },
  { name: "hast", spec: "rehype" },
  { name: "estree", spec: "recma" },
  { name: "page.js", spec: "React" },
];

export default function PipelineFigure({ lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const W = 72;
  const GAP = 32;
  const X0 = 24;
  return (
    <Figure
      title={tr("The MDX pipeline", "Le pipeline MDX")}
      label={tr("A .mdx file is parsed into mdast by remark, turned into hast by rehype, into an estree by recma, then printed as a JavaScript module exporting a React component.", "Un fichier .mdx est analysé en mdast par remark, transformé en hast par rehype, en estree par recma, puis imprimé en module JavaScript qui exporte un composant React.")}
    >
      <svg className={s.walletSvg} viewBox="0 20 560 84" aria-hidden="true">
        {STAGES.map((st, i) => {
          const x = X0 + i * (W + GAP);
          const last = i === STAGES.length - 1;
          return (
            <g key={st.name}>
              <rect className={i === 0 || last ? s.focus : s.plate} x={x} y={40} width={W} height={32} rx={8} />
              <text className={s.name} x={x + W / 2} y={60} textAnchor="middle">{st.name}</text>
              <text className={s.spec} x={x + W / 2} y={90} textAnchor="middle">{st.spec === "text" ? tr("text", "texte") : st.spec}</text>
              {!last && (
                <>
                  <path className={s.leader} d={`M${x + W + 6} 56H${x + W + GAP - 6}`} />
                  <path className={s.leader} d={`M${x + W + GAP - 11} 53L${x + W + GAP - 6} 56L${x + W + GAP - 11} 59`} />
                </>
              )}
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}

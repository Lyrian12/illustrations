import Figure from "./Figure";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 06: a figure on a page, and the markup it is made of. The curve on the left is drawn from
 * the very numbers written on the right, so the drawing keeps its own promise.
 */
const CURVE = "M52 140C92 140 96 92 128 92S164 140 204 104";
const NODES = [[52, 140], [128, 92], [204, 104]];
const MARKUP = ["<svg viewBox=\"0 0 480 200\">", "  <path class=\"line\"", "    d=\"M52 140", "       C92 140 96 92 128 92", "       S164 140 204 104\"/>", "  <circle class=\"dot\"", "    cx=\"128\" cy=\"92\"/>", "</svg>"];

export default function ExtractFigure({ lang = "en" }: { step?: number; lang?: Lang }) {
  const title = lang === "fr" ? "De la page au balisage" : "From the page to its markup";
  return (
    <Figure
      title={title}
      label={lang === "fr" ? "Une fenêtre de navigateur montre une courbe, sélectionnée ; une flèche mène au code SVG qui la dessine, avec ses vraies coordonnées." : "A browser window shows a curve, selected; an arrow leads to the SVG code that draws it, with its real coordinates."}
    >
      <div className={s.canvas}>
        <svg className={s.svg} viewBox="0 0 480 200" fill="none" aria-hidden="true">
          {/* the page */}
          <rect className={s.plate} x={24} y={20} width={208} height={160} rx={8} />
          <path className={s.leader} d="M24 40H232" opacity={0.5} />
          {[36, 46, 56].map((x) => <circle key={x} className={s.chip} cx={x} cy={30} r={2.5} />)}
          <rect className={s.ink} x={72} y={27} width={96} height={6} rx={3} />
          <rect className={s.ink} x={40} y={52} width={84} height={5} rx={2.5} />
          <rect className={s.ink} x={40} y={62} width={56} height={4} rx={2} />

          {/* the figure, selected as DevTools does it */}
          <rect className={s.focus} x={40} y={78} width={176} height={86} rx={3} />
          <path className={s.line} d={CURVE} />
          {NODES.map(([x, y]) => <circle key={x} className={s.dot} cx={x} cy={y} r={3} />)}

          {/* …and what it is made of */}
          <path className={s.leader} d="M240 121H268M263 118L268 121L263 124" />
          <rect className={s.plate} x={276} y={20} width={180} height={160} rx={8} />
          {MARKUP.map((line, i) => (
            <text key={i} className={s.markup} x={290} y={48 + i * 17} xmlSpace="preserve">{line}</text>
          ))}
        </svg>
      </div>
    </Figure>
  );
}

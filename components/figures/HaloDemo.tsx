import Figure from "./Figure";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/** Lesson 02: the same label over a dashed line, without and with the paint-order halo. */
export default function HaloDemo({ lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  return (
    <Figure title={tr("Text halo", "Halo de texte")} label={tr("A label over a dashed line: on the left the line cuts through the text, on the right a background-coloured stroke knocks the line out.", "Un libellé sur une ligne pointillée : à gauche la ligne traverse le texte, à droite un contour couleur de fond la masque.")}>
      <div className={s.canvas}>
        <svg className={s.svg} viewBox="0 0 480 48" fill="none" aria-hidden="true">
          <path className={s.guide} d="M24 24H216" />
          <text className={`${s.text} ${s.nohalo}`} x={60} y={27}>{tr("without halo", "sans halo")}</text>
          <path className={s.guide} d="M264 24H456" />
          <text className={s.text} x={306} y={27}>{tr("with halo", "avec halo")}</text>
        </svg>
      </div>
    </Figure>
  );
}

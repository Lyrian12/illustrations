import type { ReactNode } from "react";
import s from "./figure.module.css";

/**
 * The frame every figure sits in: a hairline header with an auto-numbered
 * title ("Figure N"), then a panel that scrolls sideways instead of shrinking.
 * `label` is the accessible description; the drawing inside is aria-hidden.
 */
export default function Figure({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <figure className={s.chart} data-chart aria-label={label}>
      <div className={s.head}>
        <span className={s.title}>{title}</span>
      </div>
      <div className={s.panel}>{children}</div>
    </figure>
  );
}

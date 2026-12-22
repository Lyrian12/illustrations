"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { UI, localHref, type Lang } from "@/lib/i18n";
import BrokenPath from "./BrokenPath";
import s from "./not-found.module.css";

/** The 404 page's content. Its words follow the drawing: they change once the path is mended. */
export default function NotFoundScene({ lang }: { lang: Lang }) {
  const t = UI[lang].notFound;
  const [mended, setMended] = useState(false);
  const scene = useRef<HTMLElement>(null);

  /**
   * Mend or break the 0. The control that was used disappears and the opposite one takes its place
   * (the loose end ⇄ "break it again"), so a keyboard reader's focus moves from one to the other.
   */
  const change = (next: boolean) => {
    const byKeyboard = document.activeElement?.matches(":focus-visible");
    setMended(next);
    if (!byKeyboard) return;
    requestAnimationFrame(() => scene.current?.querySelector<HTMLElement | SVGElement>(next ? "button" : "[role=button]")?.focus());
  };

  return (
    <main ref={scene} className={s.page}>
      <BrokenPath mended={mended} grabLabel={t.mend} onMend={() => change(true)} />
      <div aria-live="polite">
        <h1 className={s.title}>{mended ? t.mendedTitle : t.title}</h1>
        <p className={s.body}>{mended ? t.mendedBody : t.body}</p>
      </div>
      <div className={s.actions}>
        <Link href={localHref(lang, "/")} className="button button--primary">{t.home}</Link>
        <Link href={localHref(lang, "/lessons")} className="button">{t.lessons}</Link>
      </div>
      {/* the drawing shows what to do; those who can't see it are told */}
      {!mended && <p className="visually-hidden">{t.scene}</p>}
      <p className={s.after}>
        {mended && <button type="button" className={s.again} onClick={() => change(false)}>{t.again}</button>}
      </p>
    </main>
  );
}

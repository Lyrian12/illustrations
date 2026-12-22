"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { NOTHING, onProgress, progress, remember, resumeAt } from "@/lib/progress";
import { UI, localHref, type Lang } from "@/lib/i18n";

/** The pages are static, so they are sent as to a new reader; what the browser remembers comes right after. */
const useProgress = () => useSyncExternalStore(onProgress, progress, () => NOTHING);

/** Sits in the band that closes a lesson: notes that the lesson was opened, then, once in sight, that it was read. */
export function Remember({ slug }: { slug: string }) {
  const end = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    remember((was) => ({ ...was, last: slug }));
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      remember((was) => ({ last: slug, read: [...new Set([...was.read, slug])] }));
      seen.disconnect();
    });
    if (end.current) seen.observe(end.current);
    return () => seen.disconnect();
  }, [slug]);
  // out of the band's grid, but not .visually-hidden: what is clipped never comes in sight
  return <span ref={end} style={{ position: "absolute" }} aria-hidden="true" />;
}

/** The list's main button: the first lesson, or the one where the reader left off. */
export function StartButton({ slugs, lang }: { slugs: string[]; lang: Lang }) {
  const t = UI[lang].lesson;
  const at = resumeAt(slugs, useProgress());
  return (
    <Link href={localHref(lang, `/lessons/${slugs[at ?? 0]}`)} className="button button--primary">
      {at === undefined ? t.start : t.resume(at + 1)}
    </Link>
  );
}

/** A green check after the title of a lesson read to the end. */
export function ReadCheck({ slug, lang }: { slug: string; lang: Lang }) {
  if (!useProgress().read.includes(slug)) return null;
  return (
    <>
      <svg className="card-read" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
      <span className="visually-hidden">{UI[lang].lesson.read}</span>
    </>
  );
}

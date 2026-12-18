import Link from "next/link";
import { LESSONS, neighbours } from "@/lib/lessons";
import { UI, localHref, type Lang } from "@/lib/i18n";

/** "Illustrations · Lesson N of M" above a lesson. */
export function LessonHeader({ slug, lang }: { slug: string; lang: Lang }) {
  const { index } = neighbours(slug);
  return (
    <p className="eyebrow">
      <Link href={localHref(lang, "/lessons")}>{UI[lang].lessons}</Link> · {UI[lang].lessonOf(index + 1, LESSONS.length)}
    </p>
  );
}

/** Previous / next lesson links below a lesson. */
export function LessonFooter({ slug, lang }: { slug: string; lang: Lang }) {
  const { prev, next } = neighbours(slug);
  return (
    <nav className="pager">
      {prev ? <Link href={localHref(lang, `/lessons/${prev.slug}`)}>← {prev.title[lang]}</Link> : <span />}
      {next ? <Link href={localHref(lang, `/lessons/${next.slug}`)}>{next.title[lang]} →</Link> : <span />}
    </nav>
  );
}

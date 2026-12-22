import Link from "next/link";
import LessonSources from "./LessonSources";
import { LESSONS, neighbours } from "@/lib/lessons";
import type { Outline } from "@/lib/lesson-content";
import { UI, localHref, type Lang } from "@/lib/i18n";

/** Under the title: where this lesson sits in the course, how long it takes, and whose work it is after. */
export function LessonFacts({ slug, outline, lang }: { slug: string; outline: Outline; lang: Lang }) {
  const t = UI[lang];
  const { index } = neighbours(slug);
  return (
    <div className="lesson-facts">
      <p>
        <Link href={localHref(lang, "/lessons")}>{t.lessonOf(index + 1, LESSONS.length)}</Link>
        <span>{t.lesson.length[outline.kind](outline.count, outline.minutes)}</span>
      </p>
      <LessonSources sources={LESSONS[index].sources} lang={lang} />
    </div>
  );
}

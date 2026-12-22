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

/** "Étape 1 : les trajets" → "Les trajets". In a numbered-by-sight list, the word "step" is noise. */
const bare = (title: string) => {
  const rest = title.replace(/^(?:(?:Étape|Step|Partie|Part)\s+)?\d+\s*[:.]\s*/i, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** The lesson at a glance: its sections as rings along a wire, each a link. */
export function LessonPlan({ outline, lang }: { outline: Outline; lang: Lang }) {
  return (
    <nav className="plan" aria-labelledby="plan-title">
      <p className="plan-title" id="plan-title">{UI[lang].lesson.plan}</p>
      <ol>
        {outline.sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`}>{bare(s.title)}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

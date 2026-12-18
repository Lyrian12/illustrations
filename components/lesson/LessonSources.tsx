import type { Source } from "@/lib/lessons";
import { UI, type Lang } from "@/lib/i18n";

/**
 * The credit for a lesson: "After <title> by <author>, <year> ↗", linked to the original.
 * A lesson with no source says it was written for this course.
 */
export default function LessonSources({ sources, lang, className }: { sources: Source[]; lang: Lang; className?: string }) {
  const t = UI[lang].source;
  if (sources.length === 0) return <p className={className}>{t.own}</p>;
  return (
    <p className={className}>
      {t.after}{" "}
      {sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ` ${t.and} `}
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.title} ↗
          </a>{" "}
          {t.by} {s.author}
          {s.year ? `, ${s.year}` : ""}
        </span>
      ))}
    </p>
  );
}

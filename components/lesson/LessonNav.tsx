import Link from "next/link";
import { LESSONS, neighbours } from "@/lib/lessons";

/** "Lesson N of M" header + prev/next footer. Rendered by app/lessons/[...]/page.mdx via the lessons layout. */
export function LessonHeader({ slug }: { slug: string }) {
  const { index } = neighbours(slug);
  return (
    <p className="eyebrow">
      <Link href="/">Illustrations</Link> · Lesson {index + 1} of {LESSONS.length}
    </p>
  );
}

export function LessonFooter({ slug }: { slug: string }) {
  const { prev, next } = neighbours(slug);
  return (
    <nav className="pager">
      {prev ? <Link href={`/lessons/${prev.slug}`}>← {prev.title}</Link> : <span />}
      {next ? <Link href={`/lessons/${next.slug}`}>{next.title} →</Link> : <span />}
    </nav>
  );
}

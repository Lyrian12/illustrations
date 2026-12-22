import Link from "next/link";
import { neighbours } from "@/lib/lessons";
import { localHref, type Lang } from "@/lib/i18n";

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

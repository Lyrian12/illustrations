import Link from "next/link";
import { LessonPicture } from "./LessonFigure";
import { Remember } from "./Progress";
import { neighbours, shortTitle } from "@/lib/lessons";
import { UI, localHref, unbroken, type Lang } from "@/lib/i18n";

/**
 * The end of a lesson: the next one with its drawing, then the ways back. The whole band is the link
 * (its ::after covers it, see "The end" in lessons.css), and pointing at it sets the drawing in motion.
 */
export default function LessonEnd({ slug, lang }: { slug: string; lang: Lang }) {
  const t = UI[lang].lesson;
  const { prev, next } = neighbours(slug);
  const [before, title, body, href] = next
    ? [t.next, shortTitle(next, lang), next.blurb[lang], `/lessons/${next.slug}`]
    : [t.end.before, t.end.title, t.end.body, "/catalog"];

  return (
    <footer className="onward band" data-wakes>
      <span className="joint joint--top joint--start" aria-hidden="true" />
      <span className="joint joint--top joint--end" aria-hidden="true" />
      <Remember slug={slug} />
      <div className="band-text">
        <h2>{before} <Link href={localHref(lang, href)}>{title}</Link></h2>
        <p>{unbroken(body)}</p>
        <p className="onward-back">
          {prev && <Link href={localHref(lang, `/lessons/${prev.slug}`)}>{t.previous(shortTitle(prev, lang))}</Link>}
          <Link href={localHref(lang, "/lessons")}>{t.all}</Link>
        </p>
      </div>
      {next && <div className="band-figure"><LessonPicture slug={next.slug} lang={lang} on="end" /></div>}
    </footer>
  );
}

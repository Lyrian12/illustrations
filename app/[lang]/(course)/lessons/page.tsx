import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS } from "@/lib/lessons";
import { getCatalog } from "@/lib/catalog";
import LessonSources from "@/components/lesson/LessonSources";
import { UI, isLang, localHref } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: UI[lang].lessons, alternates: { languages: { en: "/en/lessons", fr: "/fr/lessons" } } };
}

/**
 * The tutorials: every lesson, in order, each credited to the work it rebuilds; then the catalog,
 * kept short — an introduction and a link. The "Explore" button in the header lands here.
 */
export default async function LessonsIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];
  const catalog = getCatalog(lang);

  return (
    <article className="page prose">
      <h1 className="visually-hidden">{t.lessons}</h1>
      <ol className="lessons">
        {LESSONS.map((l) => (
          <li key={l.slug}>
            <Link href={localHref(lang, `/lessons/${l.slug}`)}>{l.title[lang]}</Link>
            <span>{l.blurb[lang]}</span>
            <LessonSources className="source" sources={l.sources} lang={lang} />
          </li>
        ))}
      </ol>

      <section className="lessons-catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title">{t.lessonsCatalog.title}</h2>
        <p>{t.lessonsCatalog.intro}</p>
        <p className="cta">
          <Link href={localHref(lang, "/catalog")}>{t.lessonsCatalog.all(catalog.length)}</Link>
        </p>
      </section>
    </article>
  );
}

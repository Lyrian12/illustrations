import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS, PARTS, shortTitle } from "@/lib/lessons";
import { getCatalog } from "@/lib/catalog";
import LessonFigure, { LessonPicture } from "@/components/lesson/LessonFigure";
import LessonSources from "@/components/lesson/LessonSources";
import { ReadCheck, StartButton } from "@/components/lesson/Progress";
import { UI, isLang, localHref, unbroken } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: UI[lang].lessons, alternates: { languages: { en: "/en/lessons", fr: "/fr/lessons" } } };
}

/**
 * The tutorials, in the lessons' own frame: an opening with a figure to play with, then one band per
 * part of the course, each lesson with its drawing and credited to the work it rebuilds; then the
 * catalog, kept short — an introduction and a link. The "Explore" button in the header lands here.
 */
export default async function LessonsIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];
  const catalog = getCatalog(lang);

  return (
    <article className="prose course-list">
      <header className="band band--opening">
        <div className="band-text">
          <h1>{t.lessons}</h1>
          <p>{unbroken(t.intro)}</p>
          <p><StartButton slugs={LESSONS.map((l) => l.slug)} lang={lang} /></p>
        </div>
        <div className="band-figure"><LessonFigure slug="17-epicycles" lang={lang} /></div>
      </header>

      {PARTS.map((part) => (
        <section key={part.id} className="band" aria-labelledby={part.id}>
          <Joints />
          <div className="band-title">
            <h2 id={part.id}>{part.title[lang]}</h2>
            <p>{unbroken(part.blurb[lang])}</p>
          </div>
          <ol className="cards" start={LESSONS.indexOf(part.lessons[0]) + 1}>
            {part.lessons.map((l) => (
              <li key={l.slug} className="card" data-wakes>
                <LessonPicture slug={l.slug} lang={lang} on="list" />
                <h3>
                  <span className="card-n">{LESSONS.indexOf(l) + 1}</span>
                  <Link href={localHref(lang, `/lessons/${l.slug}`)}>{shortTitle(l, lang)}</Link>
                  <ReadCheck slug={l.slug} lang={lang} />
                </h3>
                <p>{unbroken(l.blurb[lang])}</p>
                <LessonSources className="source" sources={l.sources} lang={lang} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="band" aria-labelledby="catalog-title">
        <Joints />
        <div className="band-title">
          <h2 id="catalog-title">{t.lessonsCatalog.title}</h2>
        </div>
        <div className="band-text">
          <p>{unbroken(t.lessonsCatalog.intro)}</p>
          <p><Link href={localHref(lang, "/catalog")}>{t.lessonsCatalog.all(catalog.length)}</Link></p>
        </div>
      </section>
    </article>
  );
}

/** The two rings where a band's rule crosses the rails (see "Frame" in globals.css). */
const Joints = () => (
  <>
    <span className="joint joint--top joint--start" aria-hidden="true" />
    <span className="joint joint--top joint--end" aria-hidden="true" />
  </>
);

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS } from "@/lib/lessons";
import { getCatalog } from "@/lib/catalog";
import { UI, isLang, localHref } from "@/lib/i18n";
import PaywallFigure from "@/components/figures/PaywallFigure";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: UI[lang].lessons, alternates: { languages: { en: "/en/lessons", fr: "/fr/lessons" } } };
}

/** Every lesson, in order. The "Explore" button in the header lands here. */
export default async function LessonsIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];
  const count = getCatalog(lang).length;

  return (
    <article className="prose">
      <p className="eyebrow">
        <Link href={localHref(lang, "/")}>{t.site}</Link> · {t.lessons}
      </p>
      <h1>{t.lessons}</h1>
      <p>{t.intro}</p>
      <PaywallFigure lang={lang} />
      <aside className="note">
        <strong>{t.catalog}</strong>
        <div>
          <p>
            <Link href={localHref(lang, "/catalog")}>{t.catalogCta(count)}</Link> {t.catalogCtaText}
          </p>
        </div>
      </aside>
      <ol className="lessons">
        {LESSONS.map((l) => (
          <li key={l.slug}>
            <Link href={localHref(lang, `/lessons/${l.slug}`)}>{l.title[lang]}</Link>
            <span>{l.blurb[lang]}</span>
          </li>
        ))}
      </ol>
    </article>
  );
}

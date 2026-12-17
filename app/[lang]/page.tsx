import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS } from "@/lib/lessons";
import { getCatalog } from "@/lib/catalog";
import { UI, isLang, localHref } from "@/lib/i18n";
import PaywallFigure from "@/components/figures/PaywallFigure";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];
  const count = getCatalog(lang).length;

  return (
    <article className="prose">
      <h1>{t.site}</h1>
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

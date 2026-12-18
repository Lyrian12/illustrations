import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, groupNames } from "@/lib/catalog";
import { UI, isLang, localHref } from "@/lib/i18n";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: UI[lang].catalog, alternates: { languages: { en: "/en/catalog", fr: "/fr/catalog" } } };
}

export default async function CatalogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];
  const catalog = getCatalog(lang);
  const steps = catalog.reduce((n, e) => n + e.steps.length, 0);
  const inferred = catalog.flatMap((e) => e.steps).filter((s) => s.inferred).length;

  return (
    <article className="prose">
      <p className="eyebrow">
        <Link href={localHref(lang, "/")}>{t.site}</Link> · {t.catalog}
      </p>
      <h1>{t.catalogTitle(catalog.length)}</h1>
      <p>{t.catalogIntro}</p>
      <p>{t.catalogHonesty(steps, steps - inferred, inferred)}</p>

      <CatalogBrowser
        lang={lang}
        entries={catalog.map(({ slug, title, author, year, category, techniques, illustration, group }) => ({
          slug, title, author, year, category, techniques, illustration, group,
        }))}
        groups={groupNames(lang)}
      />
    </article>
  );
}

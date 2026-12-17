import type { Metadata } from "next";
import Link from "next/link";
import { CATALOG, CATEGORY_LABELS, GROUP_INFO } from "@/lib/catalog";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

export const metadata: Metadata = {
  title: "Catalog",
  description: `${CATALOG.length} illustrations by design and software engineers, broken down step by step, with references.`,
};

export default function CatalogPage() {
  const inferred = CATALOG.flatMap((e) => e.steps).filter((s) => s.inferred).length;
  const steps = CATALOG.reduce((n, e) => n + e.steps.length, 0);

  return (
    <article className="prose">
      <p className="eyebrow">
        <Link href="/">Illustrations</Link> · Catalog
      </p>
      <h1>How {CATALOG.length} illustrations were built</h1>
      <p>
        Explanatory illustrations by design engineers, software engineers and studios, each broken
        down into the steps you would take to build it, with links to the original work, its source code
        and demos where they exist.
      </p>
      <p>
        Every entry was read from the original page. Of the {steps} steps, {steps - inferred} are stated by
        the author; the {inferred} marked <span className="badge">inferred</span> are reasoned from what the
        page shows, because the author doesn&apos;t say. Always check the original before relying on a
        detail.
      </p>

      <CatalogBrowser
        entries={CATALOG.map(({ slug, title, author, year, category, techniques, illustration, group }) => ({
          slug,
          title,
          author,
          year,
          category,
          techniques,
          illustration,
          group,
        }))}
        categories={Object.entries(CATEGORY_LABELS)}
        groups={GROUP_INFO.map((g) => g.group)}
      />
    </article>
  );
}

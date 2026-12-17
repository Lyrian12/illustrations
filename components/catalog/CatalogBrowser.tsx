"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { UI, localHref, type Lang } from "@/lib/i18n";

type Item = {
  slug: string;
  title: string;
  author: string;
  year: number | null;
  category: string;
  techniques: string[];
  illustration: string;
  group: string;
};

/** Search + filter the catalog. All data is passed in from the server; filtering is client-only. */
export default function CatalogBrowser({ lang, entries, groups }: { lang: Lang; entries: Item[]; groups: string[] }) {
  const t = UI[lang];
  const categories = Object.entries(t.categories);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [group, setGroup] = useState("all");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (category === "all" || e.category === category) &&
        (group === "all" || e.group === group) &&
        (!q || [e.title, e.author, e.illustration, ...e.techniques].some((s) => s.toLowerCase().includes(q))),
    );
  }, [entries, query, category, group]);

  return (
    <div className="catalog">
      <div className="filters">
        <input type="search" placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t.searchLabel} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="all">{t.allKinds}</option>
          {categories.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
        <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Source">
          <option value="all">{t.allSources}</option>
          {groups.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <p className="count">{t.countOf(shown.length, entries.length)}</p>

      <ol className="entries">
        {shown.map((e) => (
          <li key={e.slug}>
            <Link href={localHref(lang, `/catalog/${e.slug}`)}>
              <span className="entry-title">{e.title}</span>
              <span className="entry-meta">
                {e.author}
                {e.year ? ` · ${e.year}` : ""} · {t.categories[e.category as keyof typeof t.categories]}
              </span>
              <span className="entry-blurb">{e.illustration}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

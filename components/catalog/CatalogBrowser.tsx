"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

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
export default function CatalogBrowser({
  entries,
  categories,
  groups,
}: {
  entries: Item[];
  categories: [string, string][];
  groups: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [group, setGroup] = useState("all");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (category === "all" || e.category === category) &&
        (group === "all" || e.group === group) &&
        (!q ||
          [e.title, e.author, e.illustration, ...e.techniques].some((t) => t.toLowerCase().includes(q))),
    );
  }, [entries, query, category, group]);

  const label = Object.fromEntries(categories);

  return (
    <div className="catalog">
      <div className="filters">
        <input
          type="search"
          placeholder="Search titles, authors, techniques (e.g. stroke-dashoffset)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search the catalog"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="all">All kinds</option>
          {categories.map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
        <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Source">
          <option value="all">All sources</option>
          {groups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      <p className="count">{shown.length} of {entries.length}</p>

      <ol className="entries">
        {shown.map((e) => (
          <li key={e.slug}>
            <Link href={`/catalog/${e.slug}`}>
              <span className="entry-title">{e.title}</span>
              <span className="entry-meta">
                {e.author}
                {e.year ? ` · ${e.year}` : ""} · {label[e.category]}
              </span>
              <span className="entry-blurb">{e.illustration}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

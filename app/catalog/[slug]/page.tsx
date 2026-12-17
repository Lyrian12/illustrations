import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATALOG, CATEGORY_LABELS, getEntry, neighboursOf } from "@/lib/catalog";

export function generateStaticParams() {
  return CATALOG.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = getEntry(slug);
  return e ? { title: `${e.title} — ${e.author}`, description: e.illustration } : {};
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEntry(slug);
  if (!e) notFound();
  const { prev, next, index } = neighboursOf(slug);
  const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");

  return (
    <article className="prose entry">
      <p className="eyebrow">
        <Link href="/">Illustrations</Link> · <Link href="/catalog">Catalog</Link> · {index + 1} of {CATALOG.length}
      </p>

      <h1>{e.title}</h1>
      <p className="byline">
        {e.author}
        {e.year ? ` · ${e.year}` : ""} · {CATEGORY_LABELS[e.category]} · {e.group}
      </p>

      <h2>The illustration</h2>
      <p>{e.illustration}</p>
      <p>
        <a href={e.url} target="_blank" rel="noreferrer">See the original on {host(e.url)} ↗</a>
      </p>

      <dl className="facts">
        <dt>Built with</dt>
        <dd>{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</dd>
        <dt>Techniques</dt>
        <dd>{e.techniques.map((t) => <code key={t}>{t}</code>)}</dd>
      </dl>

      <h2>How it&apos;s built, step by step</h2>
      <ol className="steps">
        {e.steps.map((s, i) => (
          <li key={i}>
            <strong>{s.title}</strong>
            {s.inferred && <span className="badge" title="Not stated by the author; reasoned from what the page shows.">inferred</span>}
            <p>{s.detail}</p>
          </li>
        ))}
      </ol>

      {e.notes && (
        <aside className="note">
          <strong>Notes</strong>
          <div><p>{e.notes}</p></div>
        </aside>
      )}

      <h2>References</h2>
      <ul className="refs">
        {e.references.map((r) => (
          <li key={r.url + r.label}>
            <span>{r.label}</span>
            <a href={r.url} target="_blank" rel="noreferrer">{r.url.replace(/^https?:\/\//, "")}</a>
          </li>
        ))}
      </ul>
      <p className="fineprint">
        This breakdown summarises {e.author}&apos;s work in our own words to help you learn from it. All credit for
        the illustration goes to its author; read the original for the full explanation.
      </p>

      <nav className="pager">
        {prev ? <Link href={`/catalog/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link href={`/catalog/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
    </article>
  );
}

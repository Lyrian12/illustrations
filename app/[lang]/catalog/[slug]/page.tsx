import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, getEntry, neighboursOf } from "@/lib/catalog";
import { UI, isLang, localHref } from "@/lib/i18n";

export function generateStaticParams() {
  return getCatalog("en").map((e) => ({ slug: e.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const e = isLang(lang) ? getEntry(lang, slug) : undefined;
  return e
    ? { title: `${e.title} — ${e.author}`, description: e.illustration, alternates: { languages: { en: `/en/catalog/${slug}`, fr: `/fr/catalog/${slug}` } } }
    : {};
}

export default async function EntryPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const e = getEntry(lang, slug);
  if (!e) notFound();
  const t = UI[lang];
  const list = getCatalog(lang);
  const { prev, next, index } = neighboursOf(lang, slug);
  const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");
  const ref = (u: string) => (u.startsWith("/") ? localHref(lang, u) : u);

  return (
    <article className="prose entry">
      <p className="eyebrow">
        <Link href={localHref(lang, "/")}>{t.site}</Link> · <Link href={localHref(lang, "/catalog")}>{t.catalog}</Link> · {t.countOf(index + 1, list.length)}
      </p>

      <h1>{e.title}</h1>
      <p className="byline">
        {e.author}
        {e.year ? ` · ${e.year}` : ""} · {t.categories[e.category]} · {e.group}
      </p>

      <h2>{t.theIllustration}</h2>
      <p>{e.illustration}</p>
      <p>
        <a href={e.url} target="_blank" rel="noreferrer">{t.seeOriginal(host(e.url))}</a>
      </p>

      <dl className="facts">
        <dt>{t.builtWith}</dt>
        <dd>{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</dd>
        <dt>{t.techniques}</dt>
        <dd>{e.techniques.map((x) => <code key={x}>{x}</code>)}</dd>
      </dl>

      <h2>{t.howBuilt}</h2>
      <ol className="steps">
        {e.steps.map((s, i) => (
          <li key={i}>
            <strong>{s.title}</strong>
            {s.inferred && <span className="badge" title={t.inferredTitle}>{t.inferred}</span>}
            <p>{s.detail}</p>
          </li>
        ))}
      </ol>

      {e.notes && (
        <aside className="note">
          <strong>{t.notes}</strong>
          <div><p>{e.notes}</p></div>
        </aside>
      )}

      <h2>{t.references}</h2>
      <ul className="refs">
        {e.references.map((r) => (
          <li key={r.url + r.label}>
            <span>{r.label}</span>
            {r.url.startsWith("/") ? (
              <Link href={ref(r.url)}>{ref(r.url)}</Link>
            ) : (
              <a href={r.url} target="_blank" rel="noreferrer">{r.url.replace(/^https?:\/\//, "")}</a>
            )}
          </li>
        ))}
      </ul>
      <p className="fineprint">{t.fineprint(e.author)}</p>

      <nav className="pager">
        {prev ? <Link href={localHref(lang, `/catalog/${prev.slug}`)}>← {prev.title}</Link> : <span />}
        {next ? <Link href={localHref(lang, `/catalog/${next.slug}`)}>{next.title} →</Link> : <span />}
      </nav>
    </article>
  );
}

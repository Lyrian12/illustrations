import type { Metadata } from "next";
import type { ComponentProps } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS } from "@/lib/lessons";
import { LESSON_CONTENT } from "@/lib/lesson-content";
import { isLang, localHref, type Lang } from "@/lib/i18n";
import { figuresIn } from "@/components/figures/registry";
import { LessonHeader, LessonFooter } from "@/components/lesson/LessonNav";
import LessonSources from "@/components/lesson/LessonSources";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug })); // × every lang from the root layout
}
export const dynamicParams = false;

async function load(lang: string, slug: string) {
  if (!isLang(lang)) return null;
  const loader = LESSON_CONTENT[lang][slug];
  return loader ? { lang, mod: await loader() } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = await load(lang, slug);
  return {
    title: l?.mod.metadata?.title,
    alternates: { languages: { en: `/en/lessons/${slug}`, fr: `/fr/lessons/${slug}` } },
  };
}

/** Markdown links: internal ones ("/catalog/…") get the language prefix, external ones open in a new tab. */
function linkIn(lang: Lang) {
  const A = ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link href={localHref(lang, href)} {...props} />
    ) : (
      <a href={href} target="_blank" rel="noreferrer" {...props} />
    );
  return A;
}

export default async function LessonPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = await load(lang, slug);
  if (!l) notFound();
  const Content = l.mod.default;
  const lesson = LESSONS.find((x) => x.slug === slug);

  return (
    <>
      <LessonHeader slug={slug} lang={l.lang} />
      {/* props.components wins over mdx-components.tsx: figures and links that know the language */}
      <Content components={{ ...figuresIn(l.lang), a: linkIn(l.lang) }} />
      {lesson && <LessonSources className="lesson-source" sources={lesson.sources} lang={l.lang} />}
      <LessonFooter slug={slug} lang={l.lang} />
    </>
  );
}

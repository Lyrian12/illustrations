import type { Metadata } from "next";
import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS } from "@/lib/lessons";
import { LESSON_CONTENT } from "@/lib/lesson-content";
import { isLang, localHref, type Lang } from "@/lib/i18n";
import { figuresIn } from "@/components/figures/registry";
import CodeBlock from "@/components/lesson/CodeBlock";
import LessonFigure from "@/components/lesson/LessonFigure";
import { LessonFooter } from "@/components/lesson/LessonNav";
import { LessonFacts, LessonPlan } from "@/components/lesson/LessonPlan";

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

/**
 * A lesson, drawn inside the same frame as the landing page: one band per section, a step beside its
 * figure. The bands come from the build (lib/mdx/rehype-lesson.mjs), their look from app/lessons.css.
 */
export default async function LessonPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = await load(lang, slug);
  if (!l?.mod.outline) notFound();
  const { default: Content, outline } = l.mod;
  const at = { slug, lang: l.lang, outline };

  return (
    <article className={`prose lesson lesson--${outline.kind}`}>
      <Content
        components={{
          // props.components wins over mdx-components.tsx: figures, links and code that know the language…
          ...figuresIn(l.lang),
          a: linkIn(l.lang),
          pre: (props: ComponentProps<"pre">) => <CodeBlock {...props} lang={l.lang} />,
          // …and the three parts of the opening the plugin leaves to the page
          LessonFacts: () => <LessonFacts {...at} />,
          LessonFigure: ({ children }: { children?: ReactNode }) => <LessonFigure {...at}>{children}</LessonFigure>,
          LessonPlan: () => <LessonPlan {...at} />,
        }}
      />
      <LessonFooter slug={slug} lang={l.lang} />
    </article>
  );
}

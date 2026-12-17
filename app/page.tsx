import Link from "next/link";
import { LESSONS } from "@/lib/lessons";
import PaywallFigure from "@/components/figures/PaywallFigure";

export default function Home() {
  return (
    <article className="prose">
      <h1>Illustrations</h1>
      <p>
        A small course: how MDX files are compiled, then how to build quiet, animated SVG
        figures, one step at a time. Every figure on these pages is plain SVG + CSS.
      </p>
      <PaywallFigure />
      <ol className="lessons">
        {LESSONS.map((l) => (
          <li key={l.slug}>
            <Link href={`/lessons/${l.slug}`}>{l.title}</Link>
            <span>{l.blurb}</span>
          </li>
        ))}
      </ol>
    </article>
  );
}

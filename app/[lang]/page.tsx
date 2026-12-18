import { notFound } from "next/navigation";
import { UI, isLang } from "@/lib/i18n";
import ThoughtSketch from "@/components/landing/ThoughtSketch";
import StructureGrid from "@/components/landing/StructureGrid";
import VectorCurve from "@/components/landing/VectorCurve";
import MotionPath from "@/components/landing/MotionPath";

/**
 * The landing page, drawn inside the frame (see "Frame" in globals.css):
 * navbar | hero | explanation | cta, each band closed by a rule with a ring on each rail.
 */
export default async function Landing({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = UI[lang];

  return (
    <main className="landing framed">
      <section className="section section--ruled hero">
        <div className="section-inner">
          <h1 className="hero-title">{t.hero.title}</h1>
          <p className="hero-sub">{t.hero.sub}</p>
          {/* the four hero drawings: 01 Thought · 02 Structure · 03 Vector · 04 Motion */}
          <ul className="hero-stage" aria-hidden="true">
            <li className="hero-slot" data-slot="1"><ThoughtSketch /></li>
            <li className="hero-slot" data-slot="2"><StructureGrid /></li>
            <li className="hero-slot" data-slot="3"><VectorCurve /></li>
            <li className="hero-slot" data-slot="4"><MotionPath /></li>
          </ul>
        </div>
        <span className="joint joint--start" aria-hidden="true" />
        <span className="joint joint--end" aria-hidden="true" />
      </section>
    </main>
  );
}

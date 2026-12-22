import { notFound } from "next/navigation";
import { UI, isLang } from "@/lib/i18n";
import ThoughtSketch from "@/components/landing/ThoughtSketch";
import StructureGrid from "@/components/landing/StructureGrid";
import VectorCurve from "@/components/landing/VectorCurve";
import MotionPath from "@/components/landing/MotionPath";
import CopyCommand from "@/components/landing/CopyCommand";
import AlarmClock from "@/components/landing/AlarmClock";
import ExplodedLayers from "@/components/landing/ExplodedLayers";
import Combination from "@/components/landing/Combination";
import FrameCurrent from "@/components/landing/FrameCurrent";

/**
 * The landing page, drawn inside the frame (see "Frame" in globals.css):
 * navbar | hero | explanation | install | footer, each band closed by a rule with a ring on each rail.
 * The footer's rule is the only strong one: the drawing ends there.
 * Inside a band, dashed lines are guides: they split the explanation into its three steps and
 * each step into its two columns.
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

      {/* ── Explanation: three steps, alternating sides (text | system, system | text, text | system) ── */}
      <section className="section section--ruled explain" aria-label={t.explain.label}>
        {t.explain.steps.map((step, i) => (
          <article key={step.title} className={i % 2 ? "step step--flip" : "step"}>
            <div className="step-text">
              <h2 className="step-title">{step.title}</h2>
              <p className="step-body">{step.body}</p>
            </div>
            <div className="step-visual">
              {/* the SVG system for this step: 1 the alarm clock, built stage by stage, 2 the exploded figure, 3 the combination */}
              <div className="system" data-step={i + 1} aria-hidden="true">
                {i === 0 && <AlarmClock />}
                {i === 1 && <ExplodedLayers />}
                {i === 2 && <Combination />}
              </div>
            </div>
          </article>
        ))}
        <span className="joint joint--start" aria-hidden="true" />
        <span className="joint joint--end" aria-hidden="true" />
      </section>

      {/* ── Install: a title, a sentence, one command ── */}
      <section className="section install" aria-labelledby="install-title">
        <div className="section-inner">
          <h2 id="install-title" className="install-title">{t.install.title}</h2>
          <p className="install-body">{t.install.body}</p>
          <CopyCommand
            runners={[
              { id: "npm", label: "npm", command: `npx skills ${t.install.add}` },
              { id: "bun", label: "bun", command: `bunx skills ${t.install.add}` },
            ]}
            group={t.install.runnerGroup}
            label={t.install.copy}
            done={t.install.copied}
          />
        </div>
      </section>

      {/* ── Footer: under the one strong rule of the page, the word, as wide as the frame ── */}
      <footer className="section landing-footer">
        <span className="joint joint--top joint--start" aria-hidden="true" />
        <span className="joint joint--top joint--end" aria-hidden="true" />
        <div className="section-inner">
          <span className="footer-word" role="img" aria-label="Illustration" />
        </div>
      </footer>

      {/* the green current in the wires of the frame: drawn last, over the rings */}
      <FrameCurrent />
    </main>
  );
}

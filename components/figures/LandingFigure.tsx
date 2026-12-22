"use client";

import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import Figure from "./Figure";
import s from "./figure.module.css";
import { onWake } from "./onWake";
import type { Lang } from "@/lib/i18n";
import ThoughtSketch from "@/components/landing/ThoughtSketch";
import StructureGrid from "@/components/landing/StructureGrid";
import VectorCurve from "@/components/landing/VectorCurve";
import MotionPath from "@/components/landing/MotionPath";
import AlarmClock from "@/components/landing/AlarmClock";
import ExplodedLayers from "@/components/landing/ExplodedLayers";
import Combination from "@/components/landing/Combination";
import Logo from "@/components/site/Logo";

/*
 * Lesson 19. The landing page's own illustrations, shown inside a lesson figure — the real
 * components, not copies. Three ways to show one:
 *
 *   <LandingFigure name="clock" />            plays, as on the landing page
 *   <LandingFigure name="clock" at={3.5} />   frozen at 3.5 s into its cycle
 *   <LandingFigure name="clock" scrub />      a slider moves through the cycle by hand
 *
 * Freezing works for both kinds of animation the drawings use:
 *   - CSS animations: Element.getAnimations({ subtree: true }) returns every running CSSAnimation
 *     under the figure; pause() it and set currentTime. currentTime counts from when the animation
 *     was created, *including* its animation-delay, so setting the same time on all of them gives
 *     the exact frame the shared cycle shows at that moment, staggers included.
 *   - SMIL (<animate>, <animateMotion>): each <svg> has its own clock; pauseAnimations() then
 *     setCurrentTime(t).
 * With reduced motion the drawings rest in their still state and there is nothing to freeze.
 */

type Name = "thought" | "structure" | "vector" | "motion" | "clock" | "layers" | "combine" | "logo";

const ART: Record<Name, { C: ComponentType; cycle: number; shape: "square" | "wide" | "logo"; en: string; fr: string }> = {
  thought: { C: ThoughtSketch, cycle: 12, shape: "square", en: "Hero 01 · Thought", fr: "Hero 01 · La pensée" },
  structure: { C: StructureGrid, cycle: 12, shape: "square", en: "Hero 02 · Structure", fr: "Hero 02 · La structure" },
  vector: { C: VectorCurve, cycle: 12, shape: "square", en: "Hero 03 · Vector", fr: "Hero 03 · Le vecteur" },
  motion: { C: MotionPath, cycle: 12, shape: "square", en: "Hero 04 · Motion", fr: "Hero 04 · Le mouvement" },
  clock: { C: AlarmClock, cycle: 14, shape: "wide", en: "Step 1 · The alarm clock", fr: "Étape 1 · Le réveil" },
  layers: { C: ExplodedLayers, cycle: 10, shape: "wide", en: "Step 2 · The exploded figure", fr: "Étape 2 · La figure éclatée" },
  combine: { C: Combination, cycle: 10, shape: "wide", en: "Step 3 · The combination", fr: "Étape 3 · La combinaison" },
  logo: { C: Logo, cycle: 2.6, shape: "logo", en: "The logo", fr: "Le logo" },
};

const BOX: Record<"square" | "wide" | "logo", CSSProperties> = {
  // the hero slot: square, the strong 1px rule, 5px corners (same values as .hero-slot)
  square: { width: "min(100%, 280px)", aspectRatio: "1 / 1" },
  // the step frame: 4:3 (same values as .system)
  wide: { width: "min(100%, 520px)", aspectRatio: "4 / 3" },
  logo: { width: "min(100%, 320px)", padding: "40px 0", display: "grid", placeItems: "center" },
};

const frame: CSSProperties = {
  margin: "0 auto",
  border: "1px solid color-mix(in oklab, var(--gray-12) 18%, transparent)",
  borderRadius: 5,
  background: "var(--background-primary)",
  overflow: "hidden",
};

export default function LandingFigure({
  name = "thought",
  at,
  scrub = false,
  title,
  lang = "en",
}: {
  name?: Name;
  at?: number;
  scrub?: boolean;
  title?: string;
  step?: number;
  lang?: Lang;
}) {
  const art = ART[name] ?? ART.thought;
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const ref = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(at ?? 0);
  const [awake, setAwake] = useState(false);
  useEffect(() => onWake(ref.current, setAwake), []); // on the lessons list, the drawing plays while it is pointed at
  const frozenAt = scrub ? time : awake ? undefined : at;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const svgs = Array.from(root.querySelectorAll("svg"));
    const anims = root.getAnimations({ subtree: true });
    if (frozenAt == null) {
      svgs.forEach((svg) => svg.unpauseAnimations());
      anims.forEach((a) => a.play());
      return;
    }
    svgs.forEach((svg) => {
      svg.pauseAnimations();
      svg.setCurrentTime(frozenAt);
    });
    anims.forEach((a) => {
      a.pause();
      a.currentTime = frozenAt * 1000;
    });
  }, [frozenAt]);

  const heading = title ?? (at != null && !scrub ? `${tr(art.en, art.fr)} · ${String(at).replace(".", tr(".", ","))} s` : tr(art.en, art.fr));
  const { C } = art;

  return (
    <Figure title={heading} label={heading}>
      <div
        ref={ref}
        aria-hidden="true"
        style={{
          ...frame,
          ...BOX[art.shape],
          ...(art.shape === "logo" ? ({ "--logo-mark-h": "76px", "--logo-word-h": "48px" } as CSSProperties) : null),
        }}
      >
        <C />
      </div>
      {scrub && (
        <div className={s.controls}>
          <input
            type="range"
            min={0}
            max={art.cycle}
            step={0.05}
            value={time}
            onChange={(e) => setTime(+e.target.value)}
            aria-label={tr("Time in the cycle", "Temps dans le cycle")}
          />
          <span style={{ fontVariantNumeric: "tabular-nums", minWidth: "9ch", textAlign: "right" }}>
            {time.toFixed(2).replace(".", tr(".", ","))} s / {art.cycle} s
          </span>
        </div>
      )}
    </Figure>
  );
}

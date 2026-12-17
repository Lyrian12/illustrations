"use client";

import { useEffect, useRef, useState } from "react";
import Figure from "./Figure";
import Grid from "./Grid";
import s from "./figure.module.css";
import { round } from "@/lib/geometry";

/*
 * Lesson 17 — Epicycles: a square wave from spinning circles. Inspired by Bartosz Ciechanowski's
 * "Sound" (ciechanow.ski/sound) and Jack Schaedler's "Circles, Sines and Signals".
 *
 *   1  one circle, one rotating arm (a phasor)      4  a second circle on the tip of the first
 *   2  its height over time is a sine wave           5  a slider for the number of circles
 *   3  animate it with requestAnimationFrame         6  pause off-screen, reduced motion (final)
 */
export const EPICYCLE_STEPS = 6;

const VIEW = { x: 0, y: 0, width: 480, height: 220 };
const C0 = { x: 120, y: 110 }; // centre of the first circle
const R = 40; // amplitude scale: the first circle's radius is 4/π · R ≈ 50.9
const PERIOD = 4; // seconds per turn of the first circle
const OMEGA = (2 * Math.PI) / PERIOD;
// Worst case: 12 circles lined up (t = 0) reach 2.225 × 50.9 ≈ 113 from the centre: 7 … 233.
// So the trace starts at 244.
const WAVE = { x0: 244, x1: 456 }; // where the trace is drawn
const SPEED = 40; // units of trace per second → one period = 160 units

/** Odd harmonics of a square wave: k = 1, 3, 5 … with amplitude 4 / (π k). */
const harmonics = (n: number) => Array.from({ length: n }, (_, i) => 2 * i + 1).map((k) => ({ k, r: ((4 / (Math.PI * k)) * R) }));

/** Height of the sum at time t (positive = up). This is the whole signal. */
const signal = (terms: { k: number; r: number }[], t: number) => terms.reduce((y, h) => y + h.r * Math.sin(h.k * OMEGA * t), 0);

const TITLES: Record<number, string> = {
  1: "Step 1 · A rotating arm",
  2: "Step 2 · Its height over time",
  3: "Step 3 · Animate it",
  4: "Step 4 · Add a second circle",
  5: "Step 5 · More circles, squarer wave",
};

export default function EpicyclesFigure({ step = EPICYCLE_STEPS }: { step?: number }) {
  const final = step >= EPICYCLE_STEPS;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0.6); // a frozen moment where the arm points up and right
  const [n, setN] = useState(step >= 5 ? 4 : step === 4 ? 2 : 1);
  const [playing, setPlaying] = useState(step === 3 || step === 4 || step === 5);
  const [visible, setVisible] = useState(true);

  // Final step: respect reduced motion (start paused) and pause while scrolled out of view.
  useEffect(() => {
    if (!final) return;
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => io.disconnect();
  }, [final]);

  // The loop: one requestAnimationFrame callback per screen refresh, advancing t by real elapsed time.
  useEffect(() => {
    if (step < 3 || !playing || !visible) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1); // cap: a background tab shouldn't make a huge jump
      last = now;
      setT((v) => v + dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [step, playing, visible]);

  const terms = harmonics(n);

  // Chain the arms: each circle is centred on the previous arm's tip.
  const arms: { c: { x: number; y: number }; tip: { x: number; y: number }; r: number }[] = [];
  let c = C0;
  for (const h of terms) {
    const a = h.k * OMEGA * t;
    const tip = { x: c.x + h.r * Math.cos(a), y: c.y - h.r * Math.sin(a) }; // minus: SVG's y points down
    arms.push({ c, tip, r: h.r });
    c = tip;
  }
  const tip = c;

  // The trace: the signal at earlier times, further right = longer ago. Computed, not stored.
  const trace =
    step >= 2
      ? Array.from({ length: Math.floor((WAVE.x1 - WAVE.x0) / 2) + 1 }, (_, i) => {
          const x = WAVE.x0 + i * 2;
          const y = C0.y - signal(terms, t - (x - WAVE.x0) / SPEED);
          return `${i ? "L" : "M"}${round(x, 1)} ${round(y, 1)}`;
        }).join("")
      : "";

  return (
    <Figure
      title={final ? "Epicycles" : TITLES[step]}
      label={final ? "Circles spinning at 1, 3, 5 … times the base speed, each riding on the last; the height of the final tip traces an approximation of a square wave." : `Epicycles figure, ${TITLES[step]}`}
    >
      <div className={s.canvas} ref={wrapRef}>
        <svg className={s.svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} fill="none" aria-hidden="true">
          {!final && step <= 2 && <Grid {...VIEW} step={20} />}

          {/* axis of the trace */}
          {step >= 2 && <path className={s.guide} d={`M${WAVE.x0} ${C0.y}H${WAVE.x1}`} />}

          {/* circles and arms */}
          {arms.map((a, i) => (
            <g key={i}>
              <circle className={s.guide} cx={a.c.x} cy={a.c.y} r={round(a.r, 2)} />
              <path className={s.line} d={`M${round(a.c.x, 2)} ${round(a.c.y, 2)}L${round(a.tip.x, 2)} ${round(a.tip.y, 2)}`} />
              <circle className={s.dot} cx={a.c.x} cy={a.c.y} r={i ? 1.5 : 2.5} />
            </g>
          ))}
          <circle className={s.accentDot} cx={tip.x} cy={tip.y} r={3} />

          {/* projection: the tip's height carried over to the start of the trace */}
          {step >= 2 && (
            <>
              <path className={s.control} d={`M${round(tip.x, 2)} ${round(tip.y, 2)}H${WAVE.x0}`} />
              <path className={s.line} d={trace} style={{ stroke: "var(--figure-accent)" }} />
              <circle className={s.accentDot} cx={WAVE.x0} cy={tip.y} r={3} />
            </>
          )}

          {step === 1 && (
            <text className={s.text} x={C0.x + 80} y={C0.y - 72}>{`radius = 4/π × ${R} ≈ ${round(terms[0].r, 1)}`}</text>
          )}
          <text className={s.small} x={24} y={210}>
            {`${n} circle${n > 1 ? "s" : ""} · harmonics k = ${terms.map((h) => h.k).join(", ")} · radius = 4/(πk) × ${R}`}
          </text>
        </svg>

        {step >= 5 && (
          <div className={s.controls}>
            <button type="button" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
            <input type="range" min={1} max={12} value={n} onChange={(e) => setN(+e.target.value)} aria-label="Number of circles" />
            <span>{n} circles</span>
          </div>
        )}
      </div>
    </Figure>
  );
}

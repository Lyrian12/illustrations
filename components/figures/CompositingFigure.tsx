"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Figure from "./Figure";
import s from "./figure.module.css";
import type { Lang } from "@/lib/i18n";

/*
 * Lesson 15 — Compositing, on a <canvas>. Inspired by Bartosz Ciechanowski's "Alpha Compositing"
 * (ciechanow.ski/alpha-compositing).
 *
 *   1  a crisp canvas (devicePixelRatio) with one shape    4  six operators side by side
 *   2  a second shape drawn over it (source-over)          5  drag the circle in any panel
 *   3  an operator on its own offscreen canvas             6  theme-aware colours (final)
 */
export const COMPOSITING_STEPS = 6;

const W = 480; // logical canvas size, like a viewBox
const PANEL = { w: 136, h: 78 };
const GAP = { x: 16, y: 34 };
const OPS = ["source-over", "destination-over", "source-in", "source-out", "source-atop", "xor"] as const;
type Op = (typeof OPS)[number];
const CAPTION: Record<Op, string> = {
  "source-over": "circle over square",
  "destination-over": "square over circle",
  "source-in": "circle, only inside square",
  "source-out": "circle, only outside square",
  "source-atop": "circle on square, clipped",
  xor: "either, not both",
};

const CAPTION_FR: Record<Op, string> = {
  "source-over": "le cercle sur le carré",
  "destination-over": "le carré sur le cercle",
  "source-in": "le cercle, dans le carré",
  "source-out": "le cercle, hors du carré",
  "source-atop": "le cercle sur le carré, rogné",
  xor: "l'un ou l'autre, pas les deux",
};

type Layout = { ops: Op[]; h: number; at: (k: number) => { x: number; y: number } };
function layout(step: number): Layout {
  if (step <= 3) {
    const op: Op = step === 3 ? "source-in" : "source-over";
    return { ops: [op], h: 20 + PANEL.h + GAP.y, at: () => ({ x: (W - PANEL.w) / 2, y: 20 }) };
  }
  const x0 = (W - (3 * PANEL.w + 2 * GAP.x)) / 2; // 20
  return {
    ops: [...OPS],
    h: 20 + 2 * (PANEL.h + GAP.y),
    at: (k) => ({ x: x0 + (k % 3) * (PANEL.w + GAP.x), y: 20 + Math.floor(k / 3) * (PANEL.h + GAP.y) }),
  };
}

/** Read a CSS custom property from the page, so canvas colours follow light/dark mode. */
const token = (el: Element, name: string, fallback: string) => getComputedStyle(el).getPropertyValue(name).trim() || fallback;

const TITLES_EN: Record<number, string> = {
  1: "Step 1 · A crisp canvas",
  2: "Step 2 · Source over destination",
  3: "Step 3 · One operator, offscreen",
  4: "Step 4 · Six operators",
  5: "Step 5 · Drag the circle",
};

const TITLES_FR: Record<number, string> = {
  1: "Étape 1 · Un canvas net",
  2: "Étape 2 · La source sur la destination",
  3: "Étape 3 · Un opérateur, hors écran",
  4: "Étape 4 · Six opérateurs",
  5: "Étape 5 · Déplacer le cercle",
};

export default function CompositingFigure({ step = COMPOSITING_STEPS, lang = "en" }: { step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const TITLES = lang === "fr" ? TITLES_FR : TITLES_EN;
  const final = step >= COMPOSITING_STEPS;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [src, setSrc] = useState({ x: 80, y: 34 }); // circle centre, in panel coordinates
  const [theme, setTheme] = useState(0); // bumped when the colour scheme changes → redraw
  const dragging = useRef(false);
  const L = layout(step);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // 1. Size the backing store in *device* pixels, draw in *logical* units.
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(L.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, L.h);

    const colours = final
      ? { dst: token(canvas, "--blue", "#41a4ff"), src: token(canvas, "--red", "#e5484d"), line: token(canvas, "--gray-9", "#7e7e7e"), text: token(canvas, "--gray-11", "#4f4f4f") }
      : { dst: "#41a4ff", src: "#e5484d", line: "#7e7e7e", text: "#7e7e7e" };

    // 2. Each operator gets its own offscreen canvas: an operator affects *everything already drawn*,
    //    so panels must not share one surface.
    const off = document.createElement("canvas");
    off.width = Math.round(PANEL.w * dpr);
    off.height = Math.round(PANEL.h * dpr);
    const o = off.getContext("2d")!;

    L.ops.forEach((op, k) => {
      const { x, y } = L.at(k);
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.globalCompositeOperation = "source-over";
      o.clearRect(0, 0, PANEL.w, PANEL.h);

      // destination: a rounded square
      o.fillStyle = colours.dst;
      o.beginPath();
      o.roundRect(28, 17, 44, 44, 6);
      o.fill();

      // source: a circle, composited with this panel's operator
      if (step >= 2) {
        o.globalCompositeOperation = op;
        o.fillStyle = colours.src;
        o.beginPath();
        o.arc(src.x, src.y, 24, 0, Math.PI * 2);
        o.fill();
      }

      ctx.drawImage(off, x, y, PANEL.w, PANEL.h); // copy the panel into place
      ctx.strokeStyle = colours.line;
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x + 0.25, y + 0.25, PANEL.w - 0.5, PANEL.h - 0.5);

      ctx.fillStyle = colours.text;
      ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(op, x, y + PANEL.h + 13);
      ctx.font = "10px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(step >= 2 ? (lang === "fr" ? CAPTION_FR : CAPTION)[op] : lang === "fr" ? "destination seule" : "destination only", x, y + PANEL.h + 25);
    });
  }, [L, src, step, final, lang]);

  useEffect(() => { draw(); }, [draw, theme]);

  // Redraw when the colour scheme or the pixel ratio (zoom, moving screens) changes.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const bump = () => setTheme((t) => t + 1);
    mq.addEventListener("change", bump);
    window.addEventListener("resize", bump);
    // the reader's own choice lives in <html data-theme> (the header's theme switch)
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { mq.removeEventListener("change", bump); window.removeEventListener("resize", bump); mo.disconnect(); };
  }, []);

  /** Pointer → logical canvas coordinates → (panel, point inside panel). */
  const hit = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) * W) / r.width;
    const py = ((e.clientY - r.top) * L.h) / r.height;
    for (let k = 0; k < L.ops.length; k++) {
      const { x, y } = L.at(k);
      if (px >= x && px <= x + PANEL.w && py >= y && py <= y + PANEL.h) return { x: px - x, y: py - y };
    }
    return null;
  };
  const near = (p: { x: number; y: number }) => Math.hypot(p.x - src.x, p.y - src.y) <= 30;

  const handlers =
    step >= 5
      ? {
          onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
            const p = hit(e);
            if (p && near(p)) { e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; }
          },
          onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
            const p = hit(e);
            e.currentTarget.style.cursor = dragging.current ? "grabbing" : p && near(p) ? "grab" : "default";
            if (dragging.current && p) setSrc({ x: Math.max(0, Math.min(PANEL.w, p.x)), y: Math.max(0, Math.min(PANEL.h, p.y)) });
          },
          onPointerUp: () => (dragging.current = false),
          onPointerCancel: () => (dragging.current = false),
        }
      : {};

  return (
    <Figure
      title={final ? tr("Compositing", "Composition") : TITLES[step]}
      label={final ? tr("A red circle composited onto a blue square with six canvas operators: source-over, destination-over, source-in, source-out, source-atop and xor.", "Un cercle rouge composé sur un carré bleu avec six opérateurs du canvas : source-over, destination-over, source-in, source-out, source-atop et xor.") : TITLES[step]}
    >
      <div className={s.canvas}>
        <canvas
          ref={canvasRef}
          className={s.svg}
          role="img"
          aria-label={tr("Six panels showing canvas compositing operators; drag the circle to move it in every panel.", "Six panneaux montrant les opérateurs de composition du canvas ; déplacez le cercle pour le bouger dans tous les panneaux.")}
          style={{ aspectRatio: `${W} / ${L.h}`, touchAction: step >= 5 ? "none" : undefined }}
          {...handlers}
        />
      </div>
    </Figure>
  );
}

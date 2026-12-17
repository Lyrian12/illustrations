"use client";

import { useRef, type PointerEvent, type RefObject } from "react";
import type { Pt } from "@/lib/geometry";

/** Screen pixels → SVG user units, via the inverse of the SVG's screen transform (lesson 10). */
export function toSvgPoint(svg: SVGSVGElement | null, e: { clientX: number; clientY: number }): Pt | null {
  const ctm = svg?.getScreenCTM();
  if (!svg || !ctm) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

/**
 * Pointer handlers for dragging something inside an SVG.
 * Spread them on the element that should be grabbed; `onMove` receives SVG coordinates.
 */
export function useSvgDrag(svgRef: RefObject<SVGSVGElement | null>, onMove: (p: Pt) => void) {
  const active = useRef(false);
  return {
    onPointerDown: (e: PointerEvent<Element>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      active.current = true;
    },
    onPointerMove: (e: PointerEvent<Element>) => {
      if (!active.current) return;
      const p = toSvgPoint(svgRef.current, e);
      if (p) onMove(p);
    },
    onPointerUp: () => (active.current = false),
    onPointerCancel: () => (active.current = false),
  };
}

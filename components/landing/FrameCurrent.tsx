"use client";

import { useEffect, useRef } from "react";

/**
 * A green current wandering through the frame's wires (see "Frame" in globals.css).
 *
 * The frame is read as a network: its rings (.joint, plus the two under the navbar's rule) are the
 * nodes, the rules and the pieces of rail between rings are the wires. A few pulses travel it
 * forever. Reaching a ring, a pulse goes once round it, then leaves by another wire than the one it
 * came in by, so it never turns back: it keeps changing direction.
 *
 * The geometry is measured from the page, so the current stays on the lines at every width. Each
 * pulse is a comet: a bright head and a fading tail, moving at SPEED px/s, slow enough to sit in
 * the corner of the eye without pulling it away from the text.
 *
 * The drawing sits above the navbar so the pulses can go round the navbar's rings; once the page
 * scrolls, everything under the navbar is clipped away.
 */

const SPEED = 64; // px per second along a wire
const R = 4; // ring radius: the 9px .joint with its 1px border, measured at the border's centre
const WALKERS = 6; // pulses on the page at once
// three strokes sharing one head: a long faint tail, a body, a bright head
const LAYERS = [
  { len: 56, width: 1, opacity: 0.22 },
  { len: 28, width: 1, opacity: 0.5 },
  { len: 10, width: 1.5, opacity: 1 },
];
const SVG = "http://www.w3.org/2000/svg";

type P = { x: number; y: number };
/** one leg of a trip: in at ring `a` (from `p`), once round it, out along the wire to ring `b` */
type Leg = { p: number; a: number; b: number; start: P; body: string; len: number };
type Walker = { prev: Leg; cur: Leg; t: number; paths: SVGPathElement[] };

const unit = (from: P, to: P) => {
  const l = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / l, y: (to.y - from.y) / l };
};
const on = (c: P, u: P) => ({ x: c.x + R * u.x, y: c.y + R * u.y });

function leg(nodes: P[], p: number, a: number, b: number): Leg {
  const c = nodes[a];
  const inn = on(c, unit(c, nodes[p])); // where the wire from p meets ring a
  const out = on(c, unit(c, nodes[b])); // where the wire to b leaves it
  const end = on(nodes[b], unit(nodes[b], c)); // where that wire meets ring b
  // a full turn, then on round to the exit, the short way, without changing the sense of turning
  const ai = Math.atan2(inn.y - c.y, inn.x - c.x);
  const ao = Math.atan2(out.y - c.y, out.x - c.x);
  const d = (((ao - ai) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const sweep = d <= Math.PI + 1e-6 ? 1 : 0;
  const theta = d < 1e-6 ? 0 : sweep ? d : 2 * Math.PI - d;
  const opp = { x: 2 * c.x - inn.x, y: 2 * c.y - inn.y };
  const arc = (q: P) => `A ${R} ${R} 0 0 ${sweep} ${q.x} ${q.y}`;
  return {
    p, a, b,
    start: inn,
    body: `${arc(opp)} ${arc(inn)} ${theta ? arc(out) : ""} L ${end.x} ${end.y}`,
    len: 2 * Math.PI * R + R * theta + Math.hypot(end.x - out.x, end.y - out.y),
  };
}

/** the next ring after b, coming from a: any wire but the one just travelled */
function pick(adj: number[][], a: number, b: number) {
  const ways = adj[b].filter((n) => n !== a);
  const from = ways.length ? ways : adj[b];
  return from[Math.floor(Math.random() * from.length)];
}

export default function FrameCurrent() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const main = svg?.parentElement;
    if (!svg || !main) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let nodes: P[] = [];
    let adj: number[][] = [];
    let walkers: Walker[] = [];
    let mainTop = 0; // the page's top in document coordinates
    let navBottom = 0; // the navbar's bottom edge in the viewport

    function draw(w: Walker) {
      const d = `M ${w.prev.start.x} ${w.prev.start.y} ${w.prev.body} ${w.cur.body}`;
      const total = w.prev.len + w.cur.len;
      w.paths.forEach((path, i) => {
        path.setAttribute("d", d);
        path.setAttribute("stroke-dasharray", `${LAYERS[i].len} ${total + 100}`);
      });
    }

    function measure() {
      if (!svg || !main) return;
      const box = main.getBoundingClientRect();
      mainTop = box.top + scrollY;
      navBottom = document.querySelector(".site-header--framed")?.getBoundingClientRect().bottom ?? 0;
      const centre = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      };
      const starts = [...main.querySelectorAll(".joint--start")].map(centre).sort((a, b) => a.y - b.y);
      const ends = [...main.querySelectorAll(".joint--end")].map(centre).sort((a, b) => a.y - b.y);
      if (!starts.length || starts.length !== ends.length) return;

      // the navbar's rings sit on the page's top padding, on the same rails
      const top = parseFloat(getComputedStyle(main).paddingTop) + 0.5;
      const left = [{ x: starts[0].x, y: top }, ...starts];
      const right = [{ x: ends[0].x, y: top }, ...ends];
      const n = left.length;
      nodes = [...left, ...right]; // left ring k is node k, right ring k is node n + k
      adj = nodes.map(() => []);
      const wire = (i: number, j: number) => { adj[i].push(j); adj[j].push(i); };
      for (let k = 0; k < n; k++) wire(k, n + k); // the rules
      for (let k = 0; k < n - 1; k++) { wire(k, k + 1); wire(n + k, n + k + 1); } // the rails

      svg.setAttribute("width", String(box.width));
      svg.setAttribute("height", String(box.height));
      svg.replaceChildren();

      // start the pulses on different wires, each somewhere along its leg
      const wires = nodes.flatMap((_, i) => adj[i].filter((j) => j > i).map((j) => [i, j]));
      walkers = Array.from({ length: Math.min(WALKERS, wires.length) }, (_, k) => {
        const [i, j] = wires[Math.floor((k * wires.length) / WALKERS)];
        const [p, a] = Math.random() < 0.5 ? [i, j] : [j, i];
        const b = pick(adj, p, a);
        const g = document.createElementNS(SVG, "g");
        const paths = LAYERS.map((l) => {
          const path = document.createElementNS(SVG, "path");
          path.setAttribute("stroke-width", String(l.width));
          path.setAttribute("stroke-opacity", String(l.opacity));
          g.append(path);
          return path;
        });
        svg.append(g);
        const cur = leg(nodes, p, a, b);
        const w = { prev: leg(nodes, pick(adj, a, p), p, a), cur, t: Math.random() * cur.len, paths };
        draw(w);
        return w;
      });
    }

    let raf = 0;
    let last = performance.now();
    function frame(now: number) {
      // after a hidden tab, resume where it was rather than jumping ahead
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      // nothing may show under the navbar once the page has scrolled
      const clip = scrollY > 0 ? navBottom + scrollY - mainTop : -16;
      svg!.style.clipPath = `inset(${clip}px -16px -16px -16px)`;
      for (const w of walkers) {
        w.t += SPEED * dt;
        if (w.t >= w.cur.len) {
          w.t -= w.cur.len;
          w.prev = w.cur;
          w.cur = leg(nodes, w.prev.a, w.prev.b, pick(adj, w.prev.a, w.prev.b));
          draw(w);
        }
        const head = w.prev.len + w.t;
        w.paths.forEach((path, i) => path.setAttribute("stroke-dashoffset", String(-(head - LAYERS[i].len))));
      }
      raf = requestAnimationFrame(frame);
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    raf = requestAnimationFrame(frame);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <svg ref={ref} className="frame-current" aria-hidden="true" focusable="false" />;
}

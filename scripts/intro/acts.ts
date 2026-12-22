import { clamp, EASE, viewAt, way, type Stop, type View } from "./camera";
import { all, box, buttonOf, carry, css, letter, mark, middle, onPage, put, rise, words } from "./page";
import type { Film } from "./stage";
import { FOUR, HOST, REWIND, SHOTS, type Lang } from "./storyboard";
import { later } from "./time";

/** What each shot does that a camera alone can't. */
export type Act = {
  set?(stage: { lang: Lang; world: HTMLElement; over: HTMLElement }): void | Promise<void>;
  play?(beat: number, view: View): void | Promise<void>;
  /** The beat shown on this beat, when they are not the same. */
  tape?(beat: number): number;
  camera?(beat: number, stops: Stop[]): View;
};

// ── the landing page ─────────────────────────────────────────────────
// The same curve as the record in sound.ts: it starts, runs, and is held back.
const spin = Array.from({ length: 200 }, (_, i) => 0.6 + 5.6 * Math.sin(Math.PI * ((i + 0.5) / 200) ** 0.6) ** 1.5);
const spun = spin.reduce((a, b) => a + b);
const spunAt = (u: number) => { let sum = 0; for (let i = 0; i < u * 200; i++) sum += spin[i] * Math.min(1, u * 200 - i); return sum / spun; };

function landing(): Act {
  let title: HTMLElement[];
  let sub: HTMLElement;
  let button: HTMLElement;
  let hole: HTMLIFrameElement | null = null;
  let stage: { lang: Lang; over: HTMLElement };
  const tape = (beat: number) =>
    beat <= REWIND.from ? beat : beat >= REWIND.to ? REWIND.back + beat - REWIND.to : REWIND.from - (REWIND.from - REWIND.back) * spunAt((beat - REWIND.from) / (REWIND.to - REWIND.from));
  return {
    set(s) {
      stage = s;
      button = document.querySelector(".site-header a.button--primary")!;
      const o = letter(button, 4); // « Explorer », "Explore": the o is the fifth letter of both
      mark("o", o.x, o.y);
      title = words(document.querySelector(".hero-title")!);
      sub = document.querySelector(".hero-sub")!;
      css(`.hole { position: absolute; left: 0; top: 0; width: 100%; height: 100%; border: 0; background: #080808; }`);
    },
    tape,
    camera(beat, stops) {
      const before = stops.filter((s) => s.at <= REWIND.from);
      if (beat < REWIND.to) return viewAt(before, tape(beat));
      const there: Stop = { ...viewAt(before, REWIND.back), at: REWIND.to, move: 0, ease: "soft", push: 0.006, pan: [0, 0] };
      return viewAt([there, ...stops.slice(before.length)], beat);
    },
    async play(beat) {
      const t = tape(beat);
      title.forEach((word, i) => rise(word, (t - 9 - i * 0.5) / 0.9));
      sub.style.opacity = String(clamp((t - 13) / 0.8));
      button.style.transform = beat >= 38 && beat < 38.28 ? "scale(0.96)" : "";
      // in the middle of the letter, the page the button leads to, coming nearer
      if (beat > 38.9 && !hole) {
        hole = document.createElement("iframe");
        hole.className = "hole";
        hole.src = `/${stage.lang}/lessons`;
        stage.over.prepend(hole);
        const film = () => (hole!.contentWindow as unknown as { film?: Film } | null)?.film;
        while (!film()?.ready()) await new Promise((r) => later(r, 30));
        await film()!.build("lessons", stage.lang);
      }
      if (hole) {
        const u = clamp(beat - 39);
        hole.style.display = u > 0 ? "" : "none";
        hole.style.transform = `scale(${(0.004 * 250 ** EASE.soft(u * 0.5 + 0.5 * u ** 2)).toFixed(5)})`;
        if (u > 0) await (hole.contentWindow as unknown as { film: Film }).film.show(beat);
      }
    },
  };
}

// ── the list of lessons ──────────────────────────────────────────────
const cards = () => all(".cards > .card");
/** On the site a drawing of the list sleeps until it is pointed at. Here they all play. */
async function wake() {
  for (const host of all("[data-wakes]")) { host.dispatchEvent(new PointerEvent("pointerenter")); host.removeAttribute("data-wakes"); }
  await Promise.all(all<HTMLImageElement>("img").map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); }));
}
function lessons(): Act {
  const LIGHT = { from: 42, for: 0.7 };
  let ring: { x: number; y: number };
  let light: HTMLElement;
  return {
    async set({ world }) {
      await wake();
      const header = box(".band--opening");
      mark("opening", header.x + header.w / 2, header.y + header.h / 2 - 20);
      all(".cards").forEach((list, i) => { const b = box(list); mark(`part ${i + 1}`, 1010, b.y + 400); });
      ring = onPage(document.querySelector<SVGSVGElement>(".band--opening svg")!, 120, 110); // the first circle of the drawing
      // the page is dark, then a disc of light opens from that circle
      css(`.light { position: absolute; inset: -600px; z-index: 40; backdrop-filter: invert(1) hue-rotate(180deg) brightness(1.04); }`);
      light = put(world, "light");
    },
    play(beat) {
      const u = (beat - LIGHT.from) / LIGHT.for;
      document.documentElement.dataset.theme = u < 1 ? "dark" : "light";
      light.style.display = u > 0 && u < 1 ? "" : "none";
      light.style.clipPath = `circle(${(1700 * EASE.soft(clamp(u))).toFixed(1)}px at ${ring.x + 600}px ${ring.y + 600}px)`;
    },
  };
}

// ── four lessons, four hits ──────────────────────────────────────────
// [left, top, width, height], in parts of the frame, when there are one, two, three, four of them
const SHARES = [
  [[0, 0, 1, 1]],
  [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]],
  [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 1, 0.5]],
  [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]],
];
const ENTRANCES = [[0, 0, 1, 1], [1, 0, 0.5, 1], [0, 1, 1, 0.5], [1, 0.5, 0.5, 0.5]];

function four(): Act {
  const WAY: [number, number, number][] = [[54.2, 196, 128], [54.8, 272, 136], [55.3, 344, 104], [55.8, 344, 48], [56.2, 290, 44]];
  let panels: HTMLElement[];
  let next: HTMLButtonElement;
  let move: ReturnType<typeof carry>;
  let rounds = 0;
  const place = (panel: HTMLElement, share: number[]) => {
    const [left, top, width, height] = share.map((v) => `${(v * 100).toFixed(3)}%`);
    Object.assign(panel.style, { left, top, width, height });
  };
  return {
    async set({ world }) {
      mark("frame", 960, 540);
      await wake();
      css(`
        .sheet { position: absolute; left: 0; top: 0; z-index: 30; width: 1920px; height: 1080px; background: var(--background-primary); box-shadow: 0 0 0 4000px var(--background-primary); }
        .panel { position: absolute; box-sizing: border-box; container-type: size; padding: 0 !important; min-height: 0 !important; background: var(--background-primary); border: 1px dashed var(--rule-strong); overflow: hidden; }
        .panel::after { display: none !important; }
        .panel .in { position: absolute; inset: 7cqmin 7cqmin 5cqmin; display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 3cqmin; }
        .panel .picture { height: auto; min-height: 0; }
        .panel .name { font-size: 8cqmin; line-height: 1.15; font-weight: 500; letter-spacing: -0.035em; white-space: nowrap; }
        .panel .name span { color: var(--gray-10); margin-right: 0.35em; }
      `);
      const sheet = put(world, "sheet");
      const list = cards();
      panels = FOUR.map((n) => {
        const card = list[n - 1];
        const panel = put(sheet, "panel course", `<div class="in"><div class="name"><span>${n}</span>${card.querySelector("h3 a")!.textContent}</div></div>`);
        panel.firstElementChild!.prepend(card.querySelector(".picture")!);
        return panel;
      });
      panels.forEach((panel, i) => place(panel, SHARES[3][i]));
      const last = middle(panels[3].querySelector("svg")!); // the camera is going to enter this one
      mark("panel 4", last.x, last.y);
      next = buttonOf(panels[0], /^(Pas|Step)$/);
      move = carry(panels[2].querySelector("circle[role]")!);
    },
    play(beat) {
      // the residents move house on every half-beat
      if (rounds < Math.floor((beat - 52) * 2)) { rounds++; next.click(); }
      if (beat >= WAY[0][0]) move(way(WAY, beat));
      const n = Math.min(3, Math.floor(beat - 52 + 0.04)); // on the hit, not after it
      const u = n === 0 ? 1 : EASE.land(clamp((beat - 52 + 0.04 - n) / 0.5));
      panels.forEach((panel, i) => {
        panel.style.visibility = i <= n ? "visible" : "hidden";
        if (i > n) return;
        const [a, b] = [n > 0 && i < n ? SHARES[n - 1][i] : ENTRANCES[i], SHARES[n][i]];
        place(panel, a.map((v, k) => v + (b[k] - v) * u));
      });
    },
  };
}

// ── a lesson ─────────────────────────────────────────────────────────
const bands = () => all(".band--pair").filter((b) => b.querySelector(".band-figure :is(svg, canvas)"));

function flight(): Act {
  let bead: HTMLElement;
  let rail: { x: number; y: number };
  return {
    set() {
      rail = box(".thread");
      bead = document.querySelector<HTMLElement>(".thread-bead")!;
      bead.style.position = "absolute"; // on the site it follows the reader's scrolling
      const [opening, first, last] = [".band--opening", ".band--opening .band-figure svg", bands().at(-1)!.querySelector(".band-figure svg")!];
      const o = middle(document.querySelector(opening)!);
      mark("opening", o.x, o.y);
      const f = middle(document.querySelector(first)!);
      mark("opening figure", f.x, f.y);
      const l = middle(last);
      mark("last figure", l.x, l.y);
    },
    /** The bead of the page runs down its wire, a little ahead of us. */
    play(_, view) { bead.style.top = `${Math.max(0, view.y + 260 - rail.y)}px`; },
  };
}

type Mark = { el: SVGElement; order: number; draw: number };

/**
 * The steps of a lesson, one after the other in the same place: what a step shares with the one before
 * stays where it is, and what it adds draws itself. The drawings are the ones of the page.
 */
function steps(name: string, more: Act = {}): Act {
  const list = SHOTS.find((s) => s.name === name)!;
  const shown = list.steps!;
  const news = new Map<number, Mark[]>();
  const titles = new Map<number, HTMLElement[]>();
  const same = (el: SVGElement, svg: SVGSVGElement) => {
    const m = svg.getScreenCTM()!.inverse().multiply((el as SVGGraphicsElement).getScreenCTM()!);
    const at = [m.a, m.b, m.c, m.d, m.e, m.f].map((v) => Math.round(v * 20)).join();
    return `${el.tagName} ${["d", "x", "y", "cx", "cy", "r", "x1", "y1", "x2", "y2", "width", "height", "points"].map((a) => el.getAttribute(a)).join()} ${el.childElementCount ? "" : el.textContent} ${at}`;
  };
  return {
    async set(stage) {
      const pairs = bands();
      let before = new Set<string>();
      for (const { step } of shown) {
        const svg = pairs[step - 1].querySelector<SVGSVGElement>(".band-figure svg")!;
        const at = middle(svg);
        mark(`figure ${step}`, at.x, at.y);
        svg.dataset.step = String(step); // for the clocks of the storyboard
        const parts = all<SVGElement>("path, line, circle, ellipse, rect, polygon, polyline, text, image", svg).filter((el) => !el.closest("defs, mask, clipPath, pattern, marker"));
        const names = parts.map((el) => same(el, svg));
        const paper = (el: Element) => /grid|viewport/i.test(el.getAttribute("class") ?? ""); // the squared paper is there from the start
        const added = parts.filter((el, i) => !before.has(names[i]) && !paper(el));
        news.set(step, added.map((el, i) => {
          const style = getComputedStyle(el);
          const line = el.tagName !== "text" && style.stroke !== "none" && style.fill === "none" && style.strokeDasharray === "none" && !el.hasAttribute("pathLength");
          return { el, order: added.length > 1 ? i / (added.length - 1) : 0, draw: line ? (el as SVGGeometryElement).getTotalLength() : 0 };
        }));
        before = new Set(names);
        titles.set(step, words(pairs[step - 1].querySelector("h2")!));
      }
      mark("figure", 0, 0); // the camera's stops are given from the drawing shown (stage.ts)
      await more.set?.(stage);
    },
    async play(beat, view) {
      const i = Math.max(0, shown.findLastIndex((s) => s.at <= beat));
      const { step, at: from } = shown[i];
      const length = Math.min(1.5, (shown[i + 1]?.at ?? list.to) - from);
      for (const { el, order, draw } of news.get(step)!) {
        const u = clamp((beat - from - order * 0.45 * length) / (0.42 * length));
        if (draw) {
          el.style.strokeDasharray = u < 1 ? `${draw} ${draw}` : "";
          el.style.strokeDashoffset = u < 1 ? String(draw * (1 - EASE.soft(u))) : "";
          el.style.opacity = u > 0 ? "" : "0";
        } else el.style.opacity = u < 1 ? String(u) : "";
      }
      titles.get(step)!.forEach((word, k) => rise(word, (beat - from - k * 0.06) / 0.5));
      await more.play?.(beat, view);
    },
  };
}

/** More and more circles: the wave gets its corners. */
function harmonics(): Act {
  const COUNT: [number, number][] = [[81, 4], [81.25, 6], [81.5, 9], [81.75, 12]];
  const write = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!; // React watches its own
  let slider: HTMLInputElement;
  let n = 4;
  return {
    set() { slider = bands()[5].querySelector('input[type="range"]')!; },
    play(beat) {
      const wanted = COUNT.findLast(([at]) => at <= beat)?.[1] ?? n;
      if (wanted === n) return;
      n = wanted;
      write.call(slider, String(n));
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    },
  };
}

function lamp(): Act {
  const WAY: [number, number, number][] = [[86.5, 196, 128], [86.95, 262, 134], [87.35, 338, 112], [87.7, 352, 52], [88, 300, 44]];
  let move: ReturnType<typeof carry>;
  let page: DOMMatrix;
  return {
    set() {
      const grip = document.querySelector('.band--pair circle[role="slider"]')!;
      page = grip.closest("svg")!.getScreenCTM()!;
      move = carry(grip);
      mark("light", 0, 0);
    },
    play(beat) {
      const p = way(WAY, beat);
      const there = new DOMPoint(p.x, p.y).matrixTransform(page);
      mark("light", there.x, there.y); // for the hand
      if (beat >= WAY[0][0]) move(p);
    },
  };
}

// ── every lesson at once ─────────────────────────────────────────────
function wall(): Act {
  return {
    async set({ world }) {
      await wake();
      for (const n of [13, 14]) buttonOf(cards()[n - 1], /^(Lecture|Play)$/).click(); // these two wait for their button
      css(`
        .wall { position: absolute; left: 0; top: 0; z-index: 30; width: ${7 * 427}px; padding: 0 !important; min-height: 0 !important; background: var(--background-primary); }
        .wall::after { display: none !important; }
        .course.wall .cards { grid-template-columns: repeat(7, 427px); outline: 1px dashed var(--rule-strong); }
        .course.wall .card { grid-column: auto !important; display: block !important; height: 452px; border-width: 0 1px 1px 0 !important; }
        .course.wall .card h3 { margin-top: 28px !important; font-weight: 500; }
        .wall a { color: inherit; text-decoration: none; }
        .wall ~ *, #world > :not(.wall, script, style) { visibility: hidden; }
      `);
      const wall = put(world, "wall course", `<ol class="cards"></ol>`);
      wall.firstElementChild!.append(...cards());
      cards().forEach((card, i) => { const b = box(card); mark(`cell ${i + 1}`, b.x + b.w / 2, b.y + b.h / 2); });
    },
  };
}

// ── the last word ────────────────────────────────────────────────────
function end(): Act {
  const TEXT: Record<Lang, string> = { fr: "21 leçons, étape par étape.", en: "21 lessons, step by step." };
  let line: HTMLElement[];
  let link: HTMLElement;
  let logo: HTMLElement;
  let off: { x: number; y: number }; // how far the nib is from the middle of the frame
  return {
    set({ lang, over }) {
      mark("frame", 960, 540);
      css(`
        .end { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--background-primary); }
        .end .logo { --logo-mark-h: 210px; --logo-word-h: 128px; gap: 44px; opacity: 1; }
        .end .line { margin-top: 88px; font-size: 64px; line-height: 1.1; font-weight: 500; letter-spacing: -0.035em; }
        .end .link { margin-top: 56px; padding: 20px 34px; border-radius: 18px; background: var(--gray-12); color: var(--gray-1); font-size: 34px; line-height: 40px; font-weight: 500; }
      `);
      const card = put(over, "end", `${document.querySelector(".site-header .logo")!.outerHTML}<div class="line">${TEXT[lang]}</div><div class="link">${HOST}</div>`);
      line = words(card.querySelector(".line")!);
      link = card.querySelector(".link")!;
      logo = card.querySelector(".logo")!;
      const b = box(link);
      mark("link", b.x + b.w / 2, b.y + b.h / 2);
      const nib = middle(card.querySelector(".logo-nib")!);
      off = { x: 960 - nib.x, y: 540 - nib.y };
      const whole = box(logo);
      logo.style.transformOrigin = `${nib.x - whole.x}px ${nib.y - whole.y}px`;
    },
    play(beat) {
      // the nib is stamped in the middle, then makes room for the word it writes
      const stamp = EASE.punch(clamp((beat - 95.9) / 0.4));
      const alone = 1 - EASE.soft(clamp((beat - 96.75) / 0.75));
      logo.style.transform = `translate(${(off.x * alone).toFixed(2)}px, ${(off.y * alone).toFixed(2)}px) scale(${((0.3 + 0.7 * stamp) * (1 + 0.6 * alone)).toFixed(4)})`;
      line.forEach((word, i) => rise(word, (beat - 98 - i * 0.25) / 0.9));
      const u = EASE.punch(clamp((beat - 99.5) / 0.7));
      link.style.opacity = String(clamp((beat - 99.5) / 0.25));
      link.style.transform = `scale(${(0.8 + 0.2 * u) * (beat >= 101 && beat < 101.28 ? 0.96 : 1)})`;
    },
  };
}

export const ACTS: Record<string, Act> = {
  landing: landing(),
  lessons: lessons(),
  four: four(),
  flight: flight(),
  gears: steps("gears"),
  copies: steps("copies"),
  epicycles: steps("epicycles", harmonics()),
  visibility: steps("visibility", lamp()),
  wall: wall(),
  end: end(),
};

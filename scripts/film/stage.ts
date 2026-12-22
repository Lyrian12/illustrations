import { cameraAt, clamp, EASE, smooth, timeline, type Frame } from "./camera";
import { CAPTIONS, ENDING, ENTER_AT, FPS, HOST, OPENING, PAPER, POINTER, SIZE, TYPING, type FilmLang } from "./storyboard";

/**
 * The film set. Runs inside the page, before any of its own scripts (render.ts injects it).
 *
 *   1  takes over time: performance.now and requestAnimationFrame only move when we say so, and
 *      every CSS animation is paused and placed by hand
 *   2  clears the page: only the drawing stays, and a camera decides what part of it is seen
 *   3  adds what a film needs and a page doesn't: captions, a hand, an opening, an ending
 *
 * The page itself is untouched: the bead, the spring and the confetti are the real ones.
 */

// ── 1 · time ─────────────────────────────────────────────────────────
let now = 0; // scene time, in ms
let queue = new Map<number, FrameRequestCallback>();
let nextId = 1;
performance.now = () => now;
window.requestAnimationFrame = (cb) => { queue.set(nextId, cb); return nextId++; };
window.cancelAnimationFrame = (id) => { queue.delete(id); };
// our pointer is made of events, not of a device: there is nothing to capture
Element.prototype.setPointerCapture = () => {};

const born = new Map<Animation, number>(); // when each CSS animation was first seen

function setTime(ms: number) {
  now = ms;
  const callbacks = queue;
  queue = new Map(); // what they request now is for the next frame
  callbacks.forEach((cb) => cb(ms));
}

function placeAnimations() {
  for (const a of document.getAnimations()) {
    if (!born.has(a)) { born.set(a, now); a.pause(); }
    const t = now - born.get(a)!;
    const end = Number(a.effect?.getComputedTiming().endTime ?? Infinity);
    if (t >= end) a.finish();
    else a.currentTime = t;
  }
}

/** Let React commit what the frame changed (it schedules work on real macrotasks). */
const settle = () => new Promise<void>((done) => { setTimeout(() => setTimeout(done)); });

// ── 2 · the set ──────────────────────────────────────────────────────
const { width: W, height: H } = SIZE;
const K = W / 480; // the drawing is laid out as wide as the frame: 4 px per unit
let lang: FilmLang = "fr";
let svg: SVGSVGElement, bead: SVGGElement, grip: SVGGElement, world: HTMLElement, blur: SVGElement;
let hand: HTMLElement, bar: HTMLElement, typed: HTMLElement, wipe: HTMLElement, end: HTMLElement;
const captions: { el: HTMLElement; words: HTMLElement[] }[] = [];

const CSS = `
  html, body { overflow: hidden !important; }
  .site-header, main > :not(svg), nextjs-portal { display: none !important; }
  main { all: unset !important; }
  #world { position: fixed; inset: 0; overflow: hidden; } /* no ground of its own: blurring it would fade the edges */
  #world svg.film { position: absolute; left: 0; top: 0; width: ${W}px !important; height: ${(228 * W) / 480}px; max-width: none; transform-origin: 0 0; }
  .f { position: fixed; z-index: 5; font-family: var(--font-allo), sans-serif; color: var(--text-primary); }
  .caption { white-space: nowrap; font-weight: 500; letter-spacing: -0.04em; line-height: 1.15; }
  .caption.center { transform: translate(-50%, -50%); }
  .word { display: inline-block; overflow: hidden; vertical-align: top; padding: 0 0.06em 0.12em 0; margin-right: 0.16em; }
  .word > i { display: inline-block; font-style: normal; }
  .bar { left: 50%; top: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid var(--rule-strong); border-radius: 84px; font-size: 62px; letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; background: var(--background-primary); }
  .bar span { color: var(--gray-9); }
  .caret { width: 4px; height: 74px; margin-left: 6px; background: var(--green); border-radius: 2px; }
  .hand { left: 0; top: 0; z-index: 6; }
  .wipe { left: 0; top: 0; width: 2px; height: 2px; margin: -1px; border-radius: 50%; background: var(--green); z-index: 8; }
  .end { inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 46px; color: #fff; }
  .end .mark { width: 360px; aspect-ratio: 65.2 / 15; background: #fff; -webkit-mask: url(/brand/logo-word.svg) center / contain no-repeat; mask: url(/brand/logo-word.svg) center / contain no-repeat; }
  .end .line { font-size: 118px; font-weight: 500; letter-spacing: -0.04em; max-width: 1400px; text-wrap: balance; text-align: center; line-height: 1.12; }
  .end .url { font-size: 38px; opacity: 0.85; }
`;

function add(className: string, html = "") {
  const el = document.createElement("div");
  el.className = `f ${className}`;
  el.innerHTML = html;
  document.body.append(el);
  return el;
}
const asWords = (text: string) => text.split(" ").map((w) => `<span class="word"><i>${w}</i></span>`).join("");

function build(l: FilmLang) {
  lang = l;
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.append(style);

  const main = document.querySelector("main")!;
  world = document.createElement("div");
  world.id = "world";
  main.before(world);
  world.append(main); // moved, not copied: React keeps its nodes and its handlers
  svg = main.querySelector("svg")!;
  svg.classList.add("film");
  grip = svg.querySelector('[role="button"]')!;
  bead = svg.querySelector('[data-part="body"]')!.closest<SVGGElement>("g[transform^=translate]")!;

  // a blur along one axis at a time, for the whip pans
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute"><filter id="motion" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>`);
  blur = document.querySelector("#motion feGaussianBlur")!;

  for (const c of CAPTIONS) {
    const el = add(`caption ${c.align ?? ""}`, asWords(c.text[lang]));
    Object.assign(el.style, { left: `${c.x}%`, top: `${c.y}%`, fontSize: `${c.size}px` });
    captions.push({ el, words: [...el.querySelectorAll<HTMLElement>("i")] });
  }
  hand = add("hand", `<svg width="112" height="112" viewBox="0 0 24 24"><path d="M5 2.5L19 13.2L12.4 14.1L9 20.2Z" fill="#080808" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
  bar = add("bar", `<span>${HOST}</span><b style="font-weight:500"></b><div class="caret"></div>`);
  typed = bar.querySelector("b")!;
  wipe = add("wipe");
  end = add("end", `<div class="mark"></div><div class="line">${asWords(ENDING.text[lang])}</div><div class="url">${HOST}/${lang}/nope</div>`);
}

// ── 3 · one frame ────────────────────────────────────────────────────
let eye = { x: 288, y: 104 }; // the bead as the camera sees it: smoothed, so it never jolts
let before: Frame | null = null;
let pressed = false;

function beadPosition() {
  const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(bead.getAttribute("transform")!)!;
  return { x: +m[1], y: +m[2] };
}

function camera(t: number) {
  const b = beadPosition();
  eye = { x: eye.x + (b.x - eye.x) * 0.14, y: eye.y + (b.y - eye.y) * 0.14 };
  const f = cameraAt(t, eye);
  const zoom = 480 / f.w;
  // the viewBox starts at y = -20
  const tx = W / 2 - f.x * K * zoom;
  const ty = H / 2 - (f.y + 20) * K * zoom;
  svg.style.transform = `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${zoom.toFixed(5)})`;
  // how far the picture slid since the last frame, in px; half of it is an open shutter (180°)
  const [vx, vy] = before ? [Math.abs(f.x - before.x) * K * zoom, Math.abs(f.y - before.y) * K * zoom] : [0, 0];
  before = f;
  const fast = Math.max(vx, vy) > 24;
  blur.setAttribute("stdDeviation", `${(vx * 0.15).toFixed(2)} ${(vy * 0.15).toFixed(2)}`);
  world.style.filter = fast ? "url(#motion)" : "";
}

function paper(t: number) {
  const i = PAPER.findLastIndex((p) => p.at <= t);
  const [from, to] = [PAPER[Math.max(0, i - 1)].color, PAPER[i].color];
  const u = PAPER[i].over ? smooth(clamp((t - PAPER[i].at) / PAPER[i].over)) : 1;
  // the page's own token: anchors, map and paper are filled with it, so they change with the ground
  document.documentElement.style.setProperty("--background-primary", `rgb(${from.map((c, k) => Math.round(c + (to[k] - c) * u)).join(" ")})`);
}

const toScreen = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()!);

function pointer(t: number) {
  const i = POINTER.findIndex((p) => p.at > t);
  const visible = i > 0;
  hand.style.opacity = visible ? "1" : "0";
  if (!visible) return;
  const [a, b] = [POINTER[i - 1], POINTER[i]];
  const u = smooth((t - a.at) / (b.at - a.at));
  const p = toScreen(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u);
  const down = !!a.down;
  hand.style.transform = `translate(${p.x - 23}px, ${p.y - 12}px) scale(${down ? 0.86 : 1})`;
  hand.style.transformOrigin = "23px 12px";
  const send = (type: string) =>
    grip.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: p.x, clientY: p.y, pointerId: 1, isPrimary: true, button: 0, buttons: down ? 1 : 0 }));
  if (down && !pressed) send("pointerdown");
  send("pointermove");
  if (!down && pressed) send("pointerup");
  pressed = down;
}

function words(els: HTMLElement[], since: number, left: number) {
  els.forEach((el, i) => {
    const enter = 1 - (1 - clamp((since - i * 0.07) / 0.5)) ** 4;
    const leave = clamp(1 - (left - (els.length - 1 - i) * 0.02) / 0.22) ** 3;
    el.style.transform = `translateY(${((1 - enter) * 115 - leave * 115).toFixed(2)}%)`;
  });
}

function overlays(t: number, film: number) {
  CAPTIONS.forEach((c, i) => {
    const on = t >= c.from && t <= c.to;
    captions[i].el.style.display = on ? "" : "none";
    if (!on) return;
    words(captions[i].words, t - c.from, c.to - t);
    if (!c.align) captions[i].el.style.transform = `translate(${(-14 * (t - c.from)).toFixed(2)}px, -50%)`;
  });

  // the opening: an address nobody will find, typed, sent, flattened into the first line of the drawing
  const path = `/${lang}/nope`;
  bar.style.display = film < OPENING + 0.35 ? "" : "none";
  typed.textContent = path.slice(0, clamp(Math.floor((film - TYPING.from) / TYPING.every) + 1, 0, path.length));
  const appear = EASE.punch(clamp(film / 0.45));
  const press = Math.sin(clamp((film - ENTER_AT) / 0.22) * Math.PI) * 0.05;
  const flat = EASE.soft(clamp((film - ENTER_AT - 0.2) / 0.6));
  bar.style.width = `${1440 + flat * 480}px`;
  bar.style.height = `${168 * (1 - flat) + 2 * flat}px`;
  bar.style.borderRadius = `${84 * (1 - flat)}px`;
  bar.style.opacity = String(clamp(film / 0.15) * (1 - clamp((film - OPENING) / 0.3)));
  bar.style.transform = `translate(-50%, -50%) scale(${(0.85 + 0.15 * appear - press).toFixed(4)})`;
  for (const child of bar.children) (child as HTMLElement).style.opacity = String(1 - clamp(flat * 3));
  const caret = bar.lastElementChild as HTMLElement;
  if (film % 0.8 > 0.4 && (film < TYPING.from || film > TYPING.from + path.length * TYPING.every)) caret.style.opacity = "0";
  svg.style.opacity = String(clamp((film - OPENING + 0.25) / 0.35));

  // the ending: a disc grows from the bead until it is the whole frame
  const w = clamp((t - ENDING.wipe) / 0.75);
  const b = beadPosition();
  const p = toScreen(b.x, b.y);
  wipe.style.display = end.style.display = w > 0 ? "" : "none";
  if (w > 0) {
    wipe.style.width = wipe.style.height = `${(EASE.soft(w) * 4600).toFixed(1)}px`;
    wipe.style.margin = "0";
    wipe.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    const s = t - ENDING.wipe - 0.6;
    const rise = (d: number) => 1 - (1 - clamp((s - d) / 0.6)) ** 4;
    const [mark, , url] = [...end.children] as HTMLElement[];
    words([...end.querySelectorAll<HTMLElement>(".line i")], s - 0.15, 9);
    for (const [el, d] of [[mark, 0], [url, 0.75]] as const) {
      el.style.opacity = String(rise(d) * (el === url ? 0.85 : 1));
      el.style.transform = `translateY(${(1 - rise(d)) * 30}px)`;
    }
  }
}

const frames = timeline();

/** Render frame `i`. Frames must be played in order: the bead is a simulation, not a function of time. */
async function show(i: number) {
  const t = frames[i];
  if (i / FPS >= OPENING) setTime(t * 1000);
  camera(t);
  paper(t);
  pointer(t);
  await settle();
  placeAnimations(); // after React, so that what it just added starts now and not a frame late
  overlays(t, i / FPS);
}

const ready = () => document.fonts.status === "loaded" && queue.size > 0 && !!document.querySelector('main svg [role="button"]');

Object.assign(window, { film: { build, show, ready, frames: frames.length } });

import { clamp } from "./camera";

/** What the film needs to know of a page, and the little it writes on it. */

type Box = { x: number; y: number; w: number; h: number };

/** Where something is on the page. Only before the camera has touched it: at the set-up. */
export function box(target: string | Element): Box {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) throw new Error(`nothing on ${location.pathname} for ${target}`);
  const r = el.getBoundingClientRect();
  return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
}

// the middle of what the storyboard points at, by selector or by a name an act gave
const spots = new Map<string, { x: number; y: number }>();
export const mark = (name: string, x: number, y: number) => { spots.set(name, { x, y }); };
export function spot(name: string) {
  if (!spots.has(name)) { const b = box(name); mark(name, b.x + b.w / 2, b.y + b.h / 2); }
  return spots.get(name)!;
}

/** From the page to the screen, through the camera's matrix. `w` tells how far the point is. */
export function project(m: DOMMatrix, x: number, y: number) {
  const p = m.transformPoint(new DOMPoint(x, y));
  return { x: p.x / p.w, y: p.y / p.w, w: p.w };
}

/** The middle of a letter, to the hundredth of a pixel: the camera is going to fly through it. */
export function letter(el: Element, index: number) {
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text;
  const range = document.createRange();
  range.setStart(text, index);
  range.setEnd(text, index + 1);
  const r = range.getBoundingClientRect();
  const style = getComputedStyle(el);
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.font = `${style.fontWeight} 1000px ${style.fontFamily}`; // measured large: a canvas rounds to the pixel
  const m = pen.measureText(text.data[index]);
  const size = parseFloat(style.fontSize) / 1000;
  const base = r.y + scrollY + Math.round(m.fontBoundingBoxAscent * size); // where the page puts the line
  return { x: r.x + scrollX + ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * size, y: base + ((m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2) * size };
}

/** Cuts a text into words that can come up one by one, each from behind its own line. */
export function words(el: Element) {
  const found: HTMLElement[] = [];
  const nodes: Text[] = [];
  for (const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); walk.nextNode(); ) nodes.push(walk.currentNode as Text);
  for (const node of nodes) {
    const line = document.createDocumentFragment();
    for (const part of node.data.split(/(\s+)/)) {
      if (!part.trim()) { line.append(part); continue; }
      const word = document.createElement("span");
      word.className = "word";
      word.innerHTML = "<i></i>";
      word.firstElementChild!.textContent = part;
      found.push(word.firstElementChild as HTMLElement);
      line.append(word);
    }
    node.replaceWith(line);
  }
  return found;
}

/** `u` = 0: hidden under its line; 1: in place. */
export function rise(word: HTMLElement, u: number) {
  word.style.transform = u >= 1 ? "" : `translateY(${(120 * (1 - clamp(u)) ** 4).toFixed(2)}%)`;
}

export const css = (text: string) => {
  const style = document.createElement("style");
  style.textContent = text;
  document.head.append(style);
};

export const all = <T extends Element = HTMLElement>(selector: string, under: ParentNode = document) => [...under.querySelectorAll<T>(selector)];
/** Something of ours, among the things of the page. */
export const put = (parent: Element, className: string, html = "") => {
  const el = document.createElement("div");
  el.className = className;
  el.innerHTML = html;
  parent.append(el);
  return el;
};
export const middle = (el: Element) => { const b = box(el); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
/** From a drawing's own units to the page. */
export const onPage = (svg: SVGSVGElement, x: number, y: number) => {
  const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()!);
  return { x: p.x + scrollX, y: p.y + scrollY };
};

export const buttonOf = (under: Element, text: RegExp) => all<HTMLButtonElement>("button", under).find((b) => text.test(b.textContent!))!;

/** Takes hold of the light of lesson 18, to carry it from place to place, in the units of the drawing. */
export function carry(grip: Element) {
  const svg = grip.closest("svg")!;
  let held = false;
  return (p: { x: number; y: number }) => {
    const { x, y } = new DOMPoint(p.x, p.y).matrixTransform(svg.getScreenCTM()!); // what the page will undo to know where it is held
    const send = (type: string) => grip.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, buttons: 1 }));
    if (!held) send("pointerdown");
    held = true;
    send("pointermove");
  };
}

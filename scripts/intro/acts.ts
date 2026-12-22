import { clamp, EASE, viewAt, type Stop, type View } from "./camera";
import { all, box, css, letter, mark, onPage, put, rise, words } from "./page";
import type { Film } from "./stage";
import { REWIND, type Lang } from "./storyboard";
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

export const ACTS: Record<string, Act> = {
  landing: landing(),
  lessons: lessons(),
};

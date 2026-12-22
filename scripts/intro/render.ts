import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { browser, pixels } from "./browser";
import { SIZE } from "./size";
import { POSTER, SHOTS, type Lang } from "./storyboard";
import { BEAT, BEATS, FPS } from "./tempo";

/**
 * Films the introduction of the site:  bun run intro -- --lang fr
 *
 *   --lang fr|en       language of the pages (fr)
 *   --url URL          a running site (http://localhost:3000); a production build is best
 *   --out FILE         public/films/intro-<lang>.mp4; a poster is written next to it
 *   --workers N        browsers filming at the same time (5)
 *   --sound FILE       this WAV file rather than the music of sound.ts, which takes half a minute to play
 *   --from B, --to B   only this part of the film, in beats
 *   --draft            a quarter of the pixels, half of the images, no blur: to judge the rhythm
 *   --stills 19,40.5   only those beats, as PNG files in --out (a folder): to check a shot
 *
 * Needs Google Chrome (or CHROME=path), ffmpeg (or FFMPEG=path), and for the music a bank of sounds
 * (SOUNDFONT=path) and a few voices (VOICES=folder): see sound.ts.
 */
declare const Bun: { build(o: object): Promise<{ success: boolean; logs: unknown[]; outputs: { text(): Promise<string> }[] }> };

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const lang = arg("lang", "fr") as Lang;
const url = `${arg("url", "http://localhost:3000")}/${lang}`;
const workers = +arg("workers", "5");
const stills = arg("stills", "");
const draft = process.argv.includes("--draft");
const [from, to] = [+arg("from", "0"), +arg("to", String(BEATS))];
const out = arg("out", stills ? "stills" : `public/films/intro-${lang}.mp4`);
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";
const scale = draft ? 0.5 : 1;
const every = draft ? 2 : 1; // images

/** A piece of a shot, short enough for the work to be shared out. */
type Take = { shot: string; page: string; start: number; images: number[] };
const takes: Take[] = [];
for (const s of SHOTS) {
  const wanted = stills
    ? stills.split(",").map((b) => +b * BEAT).filter((i) => i >= s.from * BEAT && i < s.to * BEAT).sort((a, b) => a - b)
    : Array.from({ length: (s.to - s.from) * BEAT }, (_, i) => s.from * BEAT + i).filter((i) => i % every === 0 && i >= from * BEAT && i < to * BEAT);
  const length = stills ? Math.ceil(wanted.length / workers) : (2 * BEAT) / every;
  for (let i = 0; i < wanted.length; i += length) takes.push({ shot: s.name, page: s.page, start: s.from * BEAT, images: wanted.slice(i, i + length) });
}
const file = (tmp: string, take: number) => join(tmp, `take-${String(take).padStart(3, "0")}.mkv`);

/** How many pictures make the image: more of them as the frame slides faster, and four at least when the page leans, to smooth its edges. */
const SHUTTER = 0.5; // the part of an image during which light comes in
const shaken: [number, number][] = [[-0.375, -0.125], [0.125, -0.375], [0.375, 0.125], [-0.125, 0.375]];
const exposures = ({ slide, leaning }: { slide: number; leaning: boolean }) => Math.max(leaning ? 4 : 1, Math.min(24, Math.ceil((slide * SHUTTER - 1.5) / 5)));

/** One browser: takes the next piece nobody has, films it, and starts again. */
async function film(tmp: string, k: number) {
  const camera = await browser(join(tmp, `chrome-${k}`), readFileSync(join(tmp, "stage.js"), "utf8"), scale);
  let [shot, at] = ["", 0];
  try {
    for (const [i, take] of takes.entries()) {
      try { mkdirSync(join(tmp, `taken-${i}`)); } catch { continue; } // someone else has it
      if (shot !== take.shot || take.images[0] < at) {
        await camera.open(url + take.page, "!!window.film?.ready()");
        await camera.run(`film.build(${JSON.stringify(take.shot)}, ${JSON.stringify(lang)})`);
        [shot, at] = [take.shot, take.start];
      }
      const roll = stills ? null : spawn(ffmpeg, [
        "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${SIZE.width * scale}x${SIZE.height * scale}`, "-framerate", String(FPS / every), "-i", "-",
        "-c:v", "libx264rgb", "-preset", "ultrafast", "-qp", "0", file(tmp, i),
      ], { stdio: ["pipe", "inherit", "inherit"] });
      for (const image of take.images) {
        // the page has a life of its own: it goes through every image, even those it isn't filmed on
        for (at = Math.floor(at) + 1; at < image; at++) await camera.run(`film.show(${at / BEAT})`);
        at = image;
        const n = draft ? 1 : exposures(await camera.run(`film.speed(${image / BEAT})`));
        if (n === 1) {
          await camera.run(`film.show(${image / BEAT})`);
          const png = await camera.shoot();
          if (stills) writeFileSync(join(out, `${lang}-${(image / BEAT).toFixed(2).padStart(6, "0")}.png`), png);
          else await write(roll!.stdin!, pixels(png).rgb);
          continue;
        }
        const sum = new Uint32Array(SIZE.width * SIZE.height * 3 * scale * scale);
        for (let j = 0; j < n; j++) {
          const beat = (image + ((j + 0.5) / n - 0.5) * SHUTTER) / BEAT;
          await camera.run(`film.show(${Math.max(take.start / BEAT, beat)}, ${JSON.stringify(shaken[j % 4])})`);
          const { rgb } = pixels(await camera.shoot());
          for (let p = 0; p < sum.length; p++) sum[p] += rgb[p];
        }
        const mean = Uint8Array.from(sum, (v) => Math.round(v / n));
        if (stills) encode(["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${SIZE.width * scale}x${SIZE.height * scale}`, "-i", "-", join(out, `${lang}-${(image / BEAT).toFixed(2).padStart(6, "0")}.png`)], mean);
        else await write(roll!.stdin!, mean);
      }
      if (roll) {
        roll.stdin!.end();
        const code = await new Promise((done) => roll.on("exit", done));
        if (code) throw new Error(`ffmpeg stopped on take ${i}`);
        writeFileSync(join(tmp, `done-${i}`), "");
      }
    }
  } finally {
    camera.close();
  }
}

const write = (to: NodeJS.WritableStream, data: Uint8Array) => new Promise<void>((done, fail) => { to.write(data, (e) => (e ? fail(e) : done())); });
function encode(args: string[], input?: Uint8Array) {
  const r = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { input, stdio: [input ? "pipe" : "ignore", "inherit", "inherit"] });
  if (r.error || r.status) throw r.error ?? new Error("ffmpeg failed");
}

if (process.argv.includes("--worker")) {
  await film(arg("tmp", ""), +arg("worker", "0"));
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), "intro-"));
try {
  const bundle = await Bun.build({ entrypoints: [join(import.meta.dirname, "stage.ts")], target: "browser", format: "iife" });
  if (!bundle.success) throw new Error(`stage.ts: ${bundle.logs.join("\n")}`);
  writeFileSync(join(tmp, "stage.js"), await bundle.outputs[0].text());
  if (stills) mkdirSync(out, { recursive: true });

  // each browser has its own process, because reading and averaging pictures is work too
  const began = Date.now();
  const progress = setInterval(() => {
    const done = takes.filter((_, i) => existsSync(join(tmp, `done-${i}`))).length;
    if (!stills) console.log(`${done} / ${takes.length} takes, ${Math.round((Date.now() - began) / 1000)} s`);
  }, 30_000);
  await Promise.all(Array.from({ length: Math.min(workers, takes.length) }, (_, k) => new Promise<void>((done, fail) => {
    const p = spawn(process.execPath, [import.meta.filename, ...process.argv.slice(2), "--worker", String(k), "--tmp", tmp], { stdio: "inherit" });
    p.on("exit", (code) => (code ? fail(new Error(`browser ${k} stopped`)) : done()));
  })));
  clearInterval(progress);

  if (!stills) {
    let sound = arg("sound", "");
    if (!sound) {
      const [{ soundtrack }, { wav }] = await Promise.all([import("./sound"), import("./studio")]);
      sound = join(tmp, "sound.wav");
      writeFileSync(sound, wav(soundtrack().mix));
    }
    writeFileSync(join(tmp, "takes.txt"), takes.map((_, i) => `file '${file(tmp, i)}'`).join("\n"));
    mkdirSync(join(out, ".."), { recursive: true });
    const start = (from * BEAT) / FPS;
    encode([
      // -r: count the images instead of trusting the takes, whose length is stored in whole milliseconds
      "-r", String(FPS / every), "-f", "concat", "-safe", "0", "-i", join(tmp, "takes.txt"), "-ss", String(start), "-i", sound,
      // yuv420p + bt709: what every player expects; faststart: plays before it is fully downloaded
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:v", "libx264", "-preset", draft ? "veryfast" : "slow", "-crf", draft ? "24" : "17", "-tune", "animation",
      "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out,
    ]);
    if (POSTER >= from && POSTER < to) encode(["-ss", String(((POSTER - from) * BEAT) / FPS), "-i", out, "-frames:v", "1", "-q:v", "3", out.replace(/\.mp4$/, ".jpg")]);
    console.log(`${out}: ${takes.reduce((n, t) => n + t.images.length, 0)} images, ${Math.round((Date.now() - began) / 1000)} s of work`);
  }
} finally {
  await new Promise((r) => setTimeout(r, 300)); // Chrome is still closing its profile
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}

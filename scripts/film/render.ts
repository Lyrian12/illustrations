import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { timeline } from "./camera";
import { soundtrack } from "./sound";
import { FPS, SIZE, type FilmLang } from "./storyboard";

/**
 * Films the 404 page:  bun run film -- --lang fr
 *
 *   --lang fr|en      language of the page and of the captions (fr)
 *   --url URL         a running site (http://localhost:3000); a production build is best
 *   --out FILE        public/films/404-<lang>.mp4; a poster is written next to it
 *   --workers N       browsers filming at the same time (4)
 *   --stills 1.5,9    only those film seconds, as PNG files in --out (a folder): to check a shot
 *
 * Needs Google Chrome (or CHROME=path) and ffmpeg (or FFMPEG=path).
 */
declare const Bun: { build(o: object): Promise<{ success: boolean; logs: unknown[]; outputs: { text(): Promise<string> }[] }> };

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const lang = arg("lang", "fr") as FilmLang;
const url = `${arg("url", "http://localhost:3000")}/${lang}/nope`;
const workers = +arg("workers", "4");
const stills = arg("stills", "");
const out = arg("out", stills ? "stills" : `public/films/404-${lang}.mp4`);
const chrome = process.env.CHROME ?? "google-chrome";
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";

const total = timeline().length;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const bundle = await Bun.build({ entrypoints: [join(import.meta.dirname, "stage.ts")], target: "browser", format: "iife" });
if (!bundle.success) throw new Error(`stage.ts: ${bundle.logs.join("\n")}`);
const stage = await bundle.outputs[0].text();

/** A browser on the set, driven over the DevTools protocol. */
async function open(profile: string) {
  const child: ChildProcess = spawn(chrome, [
    "--headless=new", "--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none",
    "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank",
  ]);
  const port = await new Promise<string>((done, fail) => {
    child.stderr!.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(d)); if (m) done(m[1]); });
    child.on("error", fail);
    child.on("exit", () => fail(new Error("Chrome closed before it was ready")));
  });
  const pages = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
  const ws = new WebSocket(pages.find((p) => p.type === "page")!.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const pending = new Map<number, (m: { result?: any; error?: { message: string } }) => void>();
  ws.onmessage = (e) => { const m = JSON.parse(String(e.data)); pending.get(m.id)?.(m); pending.delete(m.id); };
  const send = (method: string, params: object = {}) =>
    new Promise<any>((done, fail) => {
      pending.set(++id, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression: string) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { ...SIZE, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: stage });
  await send("Page.navigate", { url });
  for (let i = 0; !(await run("!!window.film?.ready()").catch(() => false)); i++) {
    if (i > 100) throw new Error(`${url} never got ready: is the site running?`);
    await wait(150);
  }
  await run(`film.build(${JSON.stringify(lang)})`);
  return {
    show: (i: number) => run(`film.show(${i})`),
    shoot: async () => Buffer.from((await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true })).data, "base64"),
    close: () => child.kill(),
  };
}

const tmp = mkdtempSync(join(tmpdir(), "film-"));
try {
  const wanted = stills ? new Set(stills.split(",").map((s) => Math.min(total - 1, Math.round(+s * FPS)))) : null;
  if (stills) mkdirSync(out, { recursive: true });
  const count = wanted ? Math.min(workers, wanted.size) : workers;
  const list = wanted ? [...wanted].sort((a, b) => a - b) : null;
  let shot = 0;

  // Every browser plays the scene from its first frame, because the bead is simulated, but only
  // takes pictures of its own part: playing a frame is cheap, photographing it is not.
  await Promise.all(Array.from({ length: count }, async (_, k) => {
    const mine = list ? list.filter((_, i) => i % count === k) : null;
    const from = mine ? 0 : Math.floor((total * k) / count);
    const to = mine ? mine[mine.length - 1] + 1 : Math.floor((total * (k + 1)) / count);
    const set = await open(join(tmp, `chrome-${k}`));
    try {
      for (let i = 0; i < to; i++) {
        await set.show(i);
        if (mine ? !mine.includes(i) : i < from) continue;
        writeFileSync(mine ? join(out, `${lang}-${(i / FPS).toFixed(2).padStart(5, "0")}.png`) : join(tmp, `${String(i).padStart(5, "0")}.png`), await set.shoot());
        if (++shot % 200 === 0) console.log(`${shot} / ${total}`);
      }
    } finally {
      set.close();
    }
  }));

  if (!stills) {
    const got = readdirSync(tmp).filter((f) => f.endsWith(".png")).length;
    if (got !== total) throw new Error(`${got} frames out of ${total}`);
    mkdirSync(join(out, ".."), { recursive: true });
    writeFileSync(join(tmp, "sound.wav"), soundtrack(lang));
    const encode = (...args: string[]) => {
      const r = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
      if (r.error || r.status) throw r.error ?? new Error("ffmpeg failed");
    };
    encode(
      "-framerate", String(FPS), "-i", join(tmp, "%05d.png"), "-i", join(tmp, "sound.wav"),
      // yuv420p + bt709: what every player expects; faststart: plays before it is fully downloaded
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-tune", "animation",
      "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out,
    );
    const poster = timeline().findIndex((t) => t >= 27.6); // the party
    encode("-i", join(tmp, `${String(poster).padStart(5, "0")}.png`), "-q:v", "3", out.replace(/\.mp4$/, ".jpg"));
    console.log(`${out}: ${total} frames, ${(total / FPS).toFixed(1)} s`);
  }
} finally {
  await wait(300); // Chrome is still closing its profile
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}

import { spawn, type ChildProcess } from "node:child_process";
import { inflateSync } from "node:zlib";
import { SIZE } from "./size";

/** What the DevTools protocol answers: read, never built. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Answer = any;

/**
 * A browser on the set, driven over the DevTools protocol. `script` runs in every page and every
 * frame before anything of theirs. `scale` below 1 gives small pictures of the same layout (drafts).
 */
export async function browser(profile: string, script: string, scale = 1) {
  const child: ChildProcess = spawn(process.env.CHROME ?? "google-chrome", [
    "--headless=new", "--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text",
    "--remote-debugging-port=0", `--user-data-dir=${profile}`, ...(process.env.CHROME_FLAGS?.split(" ") ?? []), "about:blank",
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
  const pending = new Map<number, (m: { result?: Answer; error?: { message: string } }) => void>();
  ws.onmessage = (e) => { const m = JSON.parse(String(e.data)); pending.get(m.id)?.(m); pending.delete(m.id); };
  const send = (method: string, params: object = {}) =>
    new Promise<Answer>((done, fail) => {
      pending.set(++id, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression: string) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { ...SIZE, deviceScaleFactor: scale, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: script });

  return {
    run,
    /** Opens a page and waits until `ready` is true in it. */
    async open(url: string, ready: string) {
      await send("Page.navigate", { url });
      for (let i = 0; !(await run(ready).catch(() => false)); i++) {
        if (i > 150) throw new Error(`${url} never got ready: is the site running?`);
        await new Promise((r) => setTimeout(r, 100));
      }
    },
    /** A picture of the page, as a PNG file. */
    shoot: async () => Buffer.from((await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true })).data, "base64"),
    close: () => child.kill(),
  };
}

/** The pixels of a PNG made by Chrome, red, green, blue. Several pictures can then be averaged. */
export function pixels(png: Buffer) {
  const [width, height, type] = [png.readUInt32BE(16), png.readUInt32BE(20), png[25]];
  const parts: Buffer[] = [];
  for (let at = 8; at < png.length; ) {
    const size = png.readUInt32BE(at);
    if (png.toString("latin1", at + 4, at + 8) === "IDAT") parts.push(png.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const raw = new Uint8Array(inflateSync(Buffer.concat(parts)).buffer);
  const n = type === 6 ? 4 : 3; // bytes per pixel in the file
  const line = width * n;
  const rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) {
    const at = y * (line + 1) + 1;
    const end = at + line;
    const up = at - line - 1;
    // a line is stored as differences: with the pixel on the left, with the line above, or with both
    const kind = raw[at - 1];
    if (kind === 1) for (let i = at + n; i < end; i++) raw[i] += raw[i - n];
    else if (kind === 2) { if (y) for (let i = at, j = up; i < end; i++, j++) raw[i] += raw[j]; }
    else if (kind) {
      for (let i = 0; i < line; i++) {
        const [a, b, c] = [i < n ? 0 : raw[at + i - n], y ? raw[up + i] : 0, i < n || !y ? 0 : raw[up + i - n]];
        const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)];
        raw[at + i] += kind === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
    }
    if (n === 3) rgb.set(raw.subarray(at, end), y * line);
    else for (let i = at, out = y * width * 3; i < end; i += 4, out += 3) { rgb[out] = raw[i]; rgb[out + 1] = raw[i + 1]; rgb[out + 2] = raw[i + 2]; }
  }
  return { width, height, rgb };
}

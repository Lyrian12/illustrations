import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let .md / .mdx files be routes (app/**/page.mdx) and importable modules.
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // app/global-not-found.tsx answers every URL that matches no page. A plain app/not-found.tsx can't:
  // the root layout lives under [lang], so there is no layout above it to render the 404 in.
  experimental: { globalNotFound: true },
};

const [prettier, lesson] = ["remark-prettier.mjs", "rehype-lesson.mjs"].map((file) =>
  fileURLToPath(new URL(`./lib/mdx/${file}`, import.meta.url)),
);
// Turbopack keeps compiled lessons on disk, and can't tell that these two files are part of the
// recipe. Their fingerprint, passed as an option, makes it compile the lessons again once a plugin
// has changed (restart `next dev` to see it).
const fingerprint = [prettier, lesson].reduce((hash, file) => hash.update(readFileSync(file)), createHash("sha256")).digest("hex").slice(0, 12);

// The few colours of these two themes that are too pale to read on our code blocks (under 4.5:1),
// replaced by the same hues in GitHub's newer palette. Comments matter most: here they explain.
const colorReplacements = {
  "github-light": { "#d73a49": "#cf222e", "#e36209": "#bc4c00", "#22863a": "#1a7f37" },
  "github-dark": { "#6a737d": "#8b949e" },
};

const withMDX = createMDX({
  options: {
    // Plugins are passed as strings (and options as plain data) so Turbopack (Rust) can load them;
    // a local plugin is named by its absolute path.
    remarkPlugins: [
      "remark-gfm", // tables, strikethrough, task lists
      prettier, // format code blocks with Prettier
    ],
    rehypePlugins: [
      // Syntax colours, computed at build time. Both palettes are written as CSS variables
      // (--shiki-light / --shiki-dark) and globals.css picks one to follow the theme switch.
      // The language class tells the next plugin code from diagrams drawn in text.
      ["@shikijs/rehype", { themes: { light: "github-light", dark: "github-dark" }, colorReplacements, defaultColor: false, addLanguageClass: true }],
      [lesson, { fingerprint }], // group each lesson into bands: a step beside its figure
    ],
  },
});

export default withMDX(nextConfig);

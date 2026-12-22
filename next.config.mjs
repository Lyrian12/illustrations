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

const withMDX = createMDX({
  options: {
    // Plugins are passed as strings (and options as plain data) so Turbopack (Rust) can load them;
    // a local plugin is named by its absolute path.
    remarkPlugins: [
      "remark-gfm", // tables, strikethrough, task lists
      fileURLToPath(new URL("./lib/mdx/remark-prettier.mjs", import.meta.url)), // format code blocks with Prettier
    ],
    rehypePlugins: [
      // Syntax colours, computed at build time. Both palettes are written as CSS variables
      // (--shiki-light / --shiki-dark) and globals.css picks one to follow the theme switch.
      ["@shikijs/rehype", { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }],
    ],
  },
});

export default withMDX(nextConfig);

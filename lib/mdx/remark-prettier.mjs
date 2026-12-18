/**
 * remark plugin: format every fenced code block in the lessons with Prettier, at build time, the
 * way the editor extension formats a file on save.
 *
 * Blocks in a language Prettier knows are reformatted; everything else (text diagrams, bash, mdx)
 * is left alone. Lessons often show fragments rather than whole files — a lone attribute list, a
 * JSX comment inside a tag — and Prettier can't parse those: such a block keeps its original text
 * rather than failing the build.
 *
 * Referenced by path from next.config.mjs: under Turbopack, MDX plugins must be named by a string.
 */
import { format } from "prettier";

const PARSERS = {
  js: "babel",
  jsx: "babel",
  mjs: "babel",
  ts: "typescript",
  tsx: "typescript",
  css: "css",
  json: "json",
  html: "html",
};

/** Prettier's defaults, with a print width that fits the reading column's code blocks. */
const DEFAULTS = { printWidth: 80 };

export default function remarkPrettier(options = {}) {
  const settings = { ...DEFAULTS, ...options };

  return async function transformer(tree) {
    const blocks = [];
    (function walk(node) {
      if (node.type === "code" && PARSERS[node.lang]) blocks.push(node);
      if (node.children) node.children.forEach(walk);
    })(tree);

    await Promise.all(
      blocks.map(async (node) => {
        try {
          node.value = (await format(node.value, { ...settings, parser: PARSERS[node.lang] })).trimEnd();
        } catch {
          // a fragment Prettier can't parse: show it as written
        }
      }),
    );
  };
}

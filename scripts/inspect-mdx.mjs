// Shows every stage MDX goes through for one file.
//   bun run inspect content/example.mdx            → all stages
//   bun run inspect content/example.mdx mdast      → one stage (mdast | hast | js)
import { readFile } from "node:fs/promises";
import { createProcessor, compile } from "@mdx-js/mdx";
import { VFile } from "vfile";

const [file = "content/example.mdx", only] = process.argv.slice(2);
const source = await readFile(file, "utf8");
const show = (name) => !only || only === name;

// Strip position info so the trees are readable.
const clean = (node) =>
  JSON.stringify(node, (k, v) => (k === "position" || k === "data" ? undefined : v), 2);

/** Compact one-line-per-node outline of a tree. */
function outline(node, depth = 0, out = []) {
  const pad = "  ".repeat(depth);
  const label =
    node.type === "text" ? `text ${JSON.stringify(node.value)}` :
    node.type === "element" ? `element <${node.tagName}>` :
    node.name !== undefined ? `${node.type} <${node.name ?? ""}>` :
    node.type === "heading" ? `heading depth=${node.depth}` :
    node.type === "mdxjsEsm" ? `mdxjsEsm ${JSON.stringify(node.value.split("\n")[0])}` :
    node.type;
  out.push(pad + label);
  for (const child of node.children ?? []) outline(child, depth + 1, out);
  return out.join("\n");
}

// 1. Parse: markdown + MDX syntax → mdast (markdown abstract syntax tree)
const processor = createProcessor();
const mdast = processor.parse(new VFile({ path: file, value: source }));
if (show("mdast")) console.log("━━ 1. mdast (remark: markdown → syntax tree) ━━\n" + outline(mdast) + "\n");

// 2. Transform: mdast → hast (HTML syntax tree). remark-rehype does this inside MDX.
if (show("hast")) {
  const { toHast } = await import("mdast-util-to-hast");
  const hast = toHast(mdast, {
    passThrough: ["mdxjsEsm", "mdxFlowExpression", "mdxJsxFlowElement", "mdxJsxTextElement", "mdxTextExpression"],
  });
  console.log("━━ 2. hast (rehype: syntax tree → HTML tree) ━━\n" + outline(hast) + "\n");
}

// 3. Compile: hast → estree → JavaScript (recma). This is the module Next.js bundles.
if (show("js")) {
  const js = await compile(source, { providerImportSource: "#mdx-components" });
  console.log("━━ 3. JavaScript (recma: HTML tree → a React component module) ━━\n" + String(js));
}

if (only === "json") console.log(clean(mdast));

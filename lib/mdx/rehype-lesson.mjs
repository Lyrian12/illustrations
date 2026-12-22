/**
 * rehype plugin: give a lesson its shape, at build time.
 *
 * A lesson is plain markdown: a title, an introduction, then one `##` section per step. The page
 * needs more than a flat run of paragraphs, because it sets each step *beside* its figure. So this
 * plugin groups what the author wrote, without changing a word of it:
 *
 *   header.band--opening    the title, the first paragraph        | the figure
 *   div.band--about         the rest of the introduction          | the plan (the other way round in an essay)
 *   section.band--pair      one step: its text and code           | its figure
 *   section.band--titled    any other section: its title          | everything under it
 *
 * The author's order is kept in the page, so a narrow screen reads it top to bottom as before; the
 * two columns are the stylesheet's business (app/lessons.css).
 *
 * <LessonFacts>, <LessonFigure> and <LessonPlan> are filled in by the page (lessons/[slug]/page.tsx);
 * <LessonFigure> receives the introduction's own figure when it has one.
 * What the plugin learned on the way — the sections, the reading time — is exported as `outline`,
 * next to the lesson's own `export const metadata`.
 *
 * Referenced by path from next.config.mjs, like remark-prettier.mjs. It must run after the syntax
 * highlighter, whose lines it measures.
 */

const WORDS_PER_MINUTE = 200;
const CODE_LINES_PER_MINUTE = 40;
/** From this share of sections holding exactly one figure, the lesson is a step by step. */
const MOSTLY = 0.6;

export default function rehypeLesson() {
  return (tree) => {
    const esm = tree.children.filter((n) => n.type === "mdxjsEsm");
    const content = tree.children.filter((n) => n.type !== "mdxjsEsm" && !(n.type === "text" && !n.value.trim()));
    if (!content.some((n) => n.tagName === "h1")) return; // some other MDX file

    const { words, codeLines } = measure(content);
    const id = slugger();

    // Cut at every h2: what comes before the first one is the introduction.
    const intro = [];
    const sections = [];
    for (const node of content) {
      if (node.tagName === "h2") sections.push([node]);
      else (sections.at(-1) ?? intro).push(node);
    }
    const outline = {
      kind: sections.filter(hasOneFigure).length >= sections.length * MOSTLY ? "steps" : "essay",
      sections: sections.map((s) => ({ id: id(textOf(s[0])), title: textOf(s[0]) })),
      minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE + codeLines / CODE_LINES_PER_MINUTE)),
    };
    // a step by step counts its steps (not the recap that closes it), an essay its parts
    outline.count = outline.kind === "steps" ? sections.filter(hasOneFigure).length : sections.length;

    tree.children = [
      ...esm,
      exported("outline", outline),
      ...openingOf(intro, outline.kind),
      element("div", "bands", [
        element("div", "thread", [element("span", "thread-bead")], { ariaHidden: "true" }),
        ...sections.map((s, i) => {
          const pair = outline.kind === "steps" && hasOneFigure(s);
          return element("section", `band band--${pair ? "pair" : "titled"}`, [...joints(), ...(pair ? pairOf(s) : titledOf(s, id))], {
            id: outline.sections[i].id,
          });
        }),
      ]),
    ];
  };
}

/* ─── Bands ─────────────────────────────────────────────────────────── */

/** The title and what the lesson is about, beside its figure: the introduction's own, or the finished one. */
function openingOf(intro, kind) {
  const rest = [...intro];
  const title = rest.shift();
  const lead = rest[0]?.tagName === "p" ? [rest.shift()] : [];
  const at = rest.findIndex(isFigure);
  const own = at < 0 ? [] : rest.splice(at, 1);
  // the wide column is the figures' side in a step by step, the text's side in an essay
  const about = [...(rest.length ? [element("div", "band-text", rest)] : []), component("LessonPlan")];
  if (kind === "essay") about.reverse();
  return [
    element("header", "band band--opening", [
      element("div", "band-text", [title, ...lead, component("LessonFacts")]),
      element("div", "band-figure", [component("LessonFigure", own)]),
    ]),
    element("div", `band band--about${rest.length ? "" : " band--plan"}`, [...joints(), ...about]),
  ];
}

/** Text and code, then the figure, then what the author wrote after it. */
function pairOf(section) {
  const at = section.findIndex(isFigure);
  const after = section.slice(at + 1);
  return [
    element("div", "band-text", section.slice(0, at)),
    element("div", "band-figure", [section[at]]),
    ...(after.length ? [element("div", "band-text band-text--after", after)] : []),
  ];
}

/** The section's title, with links to its subsections when it has several, then everything under it. */
function titledOf([title, ...body], id) {
  const parts = body.filter((n) => n.tagName === "h3");
  for (const h3 of parts) h3.properties.id = id(textOf(h3));
  const links = parts.map((h3) =>
    element("li", "", [element("a", "", [{ type: "text", value: textOf(h3) }], { href: `#${h3.properties.id}` })]),
  );
  return [
    element("div", "band-title", [title, ...(links.length > 1 ? [element("ul", "band-parts", links)] : [])]),
    element("div", "band-text", body),
  ];
}

/** The two rings where a band's rule crosses the rails (see "Frame" in globals.css). */
const joints = () => ["start", "end"].map((side) => element("span", `joint joint--top joint--${side}`, [], { ariaHidden: "true" }));

/* ─── Reading the tree ──────────────────────────────────────────────── */

/** Figures are the components whose name says so: <GearsFigure>, <HaloDemo>. <Note> is text. */
const isFigure = (node) => node.type === "mdxJsxFlowElement" && /(Figure|Demo)$/.test(node.name ?? "");
const hasOneFigure = (section) => section.filter(isFigure).length === 1;

const textOf = (node) => (node.type === "text" ? node.value : (node.children ?? []).map(textOf).join(""));

/** Count what there is to read, and prepare each code block on the way. */
function measure(nodes) {
  let words = 0;
  let codeLines = 0;
  (function walk(list) {
    for (const node of list) {
      if (node.tagName === "pre") codeLines += prepareCode(node);
      else if (node.tagName === "code") words += preparePath(node);
      else if (node.type === "text") {
        node.value = unbroken(node.value);
        words += node.value.match(/\S+/g)?.length ?? 0;
      }
      else if (node.children) walk(node.children);
    }
  })(nodes);
  return { words, codeLines };
}

/**
 * Long lines wrap instead of hiding behind a scrollbar, and what wraps lines up under the code it
 * belongs to: each line carries its own indent for the stylesheet. Diagrams drawn in text keep
 * their lines whole, and say how long the longest one is so that they can be sized to fit. Returns
 * the number of lines.
 */
function prepareCode(pre) {
  const code = pre.children.find((n) => n.tagName === "code");
  const classes = [code?.properties?.className ?? code?.properties?.class ?? []].flat().join(" ");
  const lines = (code?.children ?? []).filter((n) => n.tagName === "span");
  if (!lines.length || /\blanguage-(text|plaintext|txt)\b/.test(classes)) {
    const drawing = textOf(pre).trimEnd();
    const rows = drawing.split("\n");
    pre.properties.dataDiagram = /[\u2500-\u257f]/.test(drawing) ? "lines" : "text"; // box-drawing characters must touch
    const cols = `--cols:${Math.max(...rows.map((row) => [...row].length))}`;
    pre.properties.style = [pre.properties.style, cols].filter(Boolean).join(";");
    return rows.length;
  }
  delete pre.properties.tabindex; // the highlighter makes blocks focusable so they can be scrolled: these no longer do
  delete pre.properties.tabIndex;
  for (const line of lines) {
    const indent = textOf(line).match(/^ */)[0].length;
    if (indent) line.properties.style = `--indent:${indent}`;
  }
  return lines.length;
}

/** French sets a space before : ; ! ? » and after «, but a line must not break there (same rule in lib/i18n.ts). */
const unbroken = (text) => text.replace(/ (?=[:;!?»])/g, "\u00a0").replace(/« /g, "«\u00a0");

/** A long file path in the text may go to the next line after any of its slashes. Returns the number of words. */
function preparePath(code) {
  const text = textOf(code);
  if (text.length < 20 || !/^[^\s/<]+(\/[^\s/]+)+\/?$/.test(text)) return text.match(/\S+/g)?.length ?? 0;
  code.children = text.split(/(?<=\/)/).flatMap((value, i) => [...(i ? [element("wbr", "")] : []), { type: "text", value }]);
  return 1;
}

/** "Étape 1 : les trajets" → "etape-1-les-trajets", numbered when two titles collide. */
function slugger() {
  const seen = new Map();
  return (text) => {
    const base = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n > 1 ? `${base}-${n}` : base;
  };
}

/* ─── Writing the tree ──────────────────────────────────────────────── */

const element = (tagName, className, children = [], properties = {}) => ({
  type: "element",
  tagName,
  properties: { ...properties, ...(className ? { className: className.split(" ") } : null) },
  children,
});

/** <Name />, to be found in the `components` the page passes. */
const component = (name, children = []) => ({ type: "mdxJsxFlowElement", name, attributes: [], children });

/** `export const name = value`, as the syntax tree MDX expects of an export written by hand. */
function exported(name, value) {
  const literal = (v) => {
    if (Array.isArray(v)) return { type: "ArrayExpression", elements: v.map(literal) };
    if (typeof v !== "object") return { type: "Literal", value: v, raw: JSON.stringify(v) };
    const properties = Object.entries(v).map(([key, x]) => ({
      type: "Property", kind: "init", method: false, shorthand: false, computed: false,
      key: { type: "Identifier", name: key }, value: literal(x),
    }));
    return { type: "ObjectExpression", properties };
  };
  const declaration = {
    type: "VariableDeclaration", kind: "const",
    declarations: [{ type: "VariableDeclarator", id: { type: "Identifier", name }, init: literal(value) }],
  };
  const body = [{ type: "ExportNamedDeclaration", declaration, specifiers: [], source: null, attributes: [] }];
  return { type: "mdxjsEsm", value: "", data: { estree: { type: "Program", sourceType: "module", body, comments: [] } } };
}

/**
 * The illustration catalog: how design and software engineers built their explanatory
 * illustrations, step by step, each with references back to the original work.
 *
 * Data lives in data/catalog/*.json, one file per source group. Every entry was read from
 * the original page; steps the page does not spell out are marked `inferred: true`.
 */
import joshComeau from "@/data/catalog/josh-comeau.json";
import ciechanowski from "@/data/catalog/bartosz-ciechanowski.json";
import samRose from "@/data/catalog/sam-rose.json";
import redBlobGames from "@/data/catalog/red-blob-games.json";
import maximeHeckel from "@/data/catalog/maxime-heckel.json";
import designEngineers from "@/data/catalog/design-engineers.json";
import companyEngineering from "@/data/catalog/company-engineering.json";
import codrops from "@/data/catalog/codrops.json";
import explorables from "@/data/catalog/explorables.json";
import mlAndShaders from "@/data/catalog/ml-and-shaders.json";
import svgAndCss from "@/data/catalog/svg-and-css.json";

export type Category =
  | "explorable-essay"
  | "ui-component"
  | "diagram"
  | "data-viz"
  | "svg-animation"
  | "3d-scene"
  | "shader"
  | "process";

export type Step = { title: string; detail: string; inferred: boolean };
export type Reference = { label: string; url: string };

type RawEntry = {
  url: string;
  title: string;
  author: string;
  year: number | null;
  illustration: string;
  category: string;
  stack: string[];
  techniques: string[];
  steps: Step[];
  references: Reference[];
  notes?: string;
};

type Group = { group: string; description: string; entries: RawEntry[] };

export type Entry = Omit<RawEntry, "category"> & {
  slug: string;
  group: string;
  category: Category;
};

export const CATEGORY_LABELS: Record<Category, string> = {
  "explorable-essay": "Explorable essay",
  "ui-component": "UI component",
  diagram: "Diagram",
  "data-viz": "Data visualisation",
  "svg-animation": "SVG animation",
  "3d-scene": "3D scene",
  shader: "Shader",
  process: "Process",
};

const GROUPS: Group[] = [
  joshComeau,
  ciechanowski,
  samRose,
  redBlobGames,
  maximeHeckel,
  designEngineers,
  companyEngineering,
  codrops,
  explorables,
  mlAndShaders,
  svgAndCss,
] as Group[];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

function build(): Entry[] {
  const seen = new Map<string, number>();
  const out: Entry[] = [];
  for (const g of GROUPS) {
    for (const e of g.entries) {
      if (!(e.category in CATEGORY_LABELS)) throw new Error(`Unknown category "${e.category}" in ${e.url}`);
      if (e.steps.length === 0 || e.references.length === 0) throw new Error(`Entry needs steps and references: ${e.url}`);
      let slug = slugify(`${e.author.split(/[ ,(]/)[0]}-${e.title}`);
      const n = seen.get(slug) ?? 0;
      seen.set(slug, n + 1);
      if (n) slug = `${slug}-${n + 1}`;
      out.push({ ...e, slug, group: g.group, category: e.category as Category });
    }
  }
  return out;
}

export const CATALOG: Entry[] = build();
export const GROUP_INFO = GROUPS.map((g) => ({ group: g.group, description: g.description, count: g.entries.length }));

export const getEntry = (slug: string) => CATALOG.find((e) => e.slug === slug);

export function neighboursOf(slug: string) {
  const i = CATALOG.findIndex((e) => e.slug === slug);
  return { prev: CATALOG[i - 1], next: CATALOG[i + 1], index: i };
}

/** Every technique tag with how many entries use it, most common first. */
export const TECHNIQUES = Object.entries(
  CATALOG.flatMap((e) => e.techniques).reduce<Record<string, number>>((acc, t) => ((acc[t] = (acc[t] ?? 0) + 1), acc), {}),
).sort((a, b) => b[1] - a[1]);

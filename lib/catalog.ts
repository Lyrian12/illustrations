/**
 * The illustration catalog: how design and software engineers built their explanatory
 * illustrations, step by step, each with references back to the original work.
 *
 * English data lives in data/catalog/*.json, one file per source group. French translations
 * live in data/catalog/fr/*.json, keyed by each entry's URL, and only hold the text that changes
 * (illustration, steps, notes, reference labels). Titles, URLs, stack and techniques are shared.
 * Every entry was read from the original page; steps the page does not spell out are `inferred`.
 */
import type { Lang } from "./i18n";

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

import frJoshComeau from "@/data/catalog/fr/josh-comeau.json";
import frCiechanowski from "@/data/catalog/fr/bartosz-ciechanowski.json";
import frSamRose from "@/data/catalog/fr/sam-rose.json";
import frRedBlobGames from "@/data/catalog/fr/red-blob-games.json";
import frMaximeHeckel from "@/data/catalog/fr/maxime-heckel.json";
import frDesignEngineers from "@/data/catalog/fr/design-engineers.json";
import frCompanyEngineering from "@/data/catalog/fr/company-engineering.json";
import frCodrops from "@/data/catalog/fr/codrops.json";
import frExplorables from "@/data/catalog/fr/explorables.json";
import frMlAndShaders from "@/data/catalog/fr/ml-and-shaders.json";
import frSvgAndCss from "@/data/catalog/fr/svg-and-css.json";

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

/** French: steps are [title, detail] pairs, in the same order as the English steps. */
type FrEntry = { illustration?: string; steps?: string[][]; notes?: string };
type FrGroup = { group: string; description: string; entries: Record<string, FrEntry> };

export type Entry = Omit<RawEntry, "category"> & { slug: string; group: string; category: Category; translated: boolean };

const CATEGORIES: Category[] = ["explorable-essay", "ui-component", "diagram", "data-viz", "svg-animation", "3d-scene", "shader", "process"];

const GROUPS = [joshComeau, ciechanowski, samRose, redBlobGames, maximeHeckel, designEngineers, companyEngineering, codrops, explorables, mlAndShaders, svgAndCss] as Group[];
const FR = [frJoshComeau, frCiechanowski, frSamRose, frRedBlobGames, frMaximeHeckel, frDesignEngineers, frCompanyEngineering, frCodrops, frExplorables, frMlAndShaders, frSvgAndCss] as FrGroup[];

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 72);

/** Reference labels are a small vocabulary: translate the part before any "(…)", keep the rest. */
const LABELS_FR: Record<string, string> = {
  Article: "Article", "Source code": "Code source", Source: "Source", Demo: "Démo", Demos: "Démos",
  Related: "Voir aussi", Library: "Bibliothèque", Paper: "Publication", Interview: "Entretien", Tool: "Outil",
  "Making of": "Coulisses", "Implementation guide": "Guide d'implémentation", "Author site": "Site de l'auteur",
  Prerequisite: "Prérequis", Data: "Données", "Upstream model": "Modèle d'origine", Chapter: "Chapitre",
  "Part one": "Première partie", Download: "Téléchargement", "Live page": "Page en ligne", "Live example": "Exemple en ligne",
  Prototype: "Prototype", Notebook: "Notebook", Video: "Vidéo", Site: "Site", Guide: "Guide", Sonner: "Sonner",
  "Full step-by-step lesson": "Leçon complète, étape par étape", "Step-by-step recreation": "Reconstruction étape par étape",
  "Wallet States recreation": "Reconstruction des États du portefeuille", "The tutorial being built": "Le tutoriel construit",
  "Schelling (1971)": "Schelling (1971)", "Shuffle comparison": "Comparaison des mélanges", "Framer Motion projection source": "Source de la projection Framer Motion",
  "Radix Dialog": "Radix Dialog", "Radix Tabs": "Radix Tabs", "Fitts's Law": "Loi de Fitts", "Sonner docs": "Documentation de Sonner",
};
function labelFr(label: string) {
  const m = label.match(/^(.*?)\s*(\(.*\))?$/);
  const head = m?.[1] ?? label;
  const tail = (m?.[2] ?? "").replace("(this course)", "(ce cours)").replace(/\(linked from (the )?(article|page|site header)\)/, "(lié depuis l'article)");
  const fr = LABELS_FR[head] ?? LABELS_FR[head.replace(/:.*$/, "")] ?? head;
  return tail ? `${fr} ${tail}` : fr;
}

/** Slugs come from the English entry, so /en/catalog/x and /fr/catalog/x are the same illustration. */
function build(lang: Lang): Entry[] {
  const seen = new Map<string, number>();
  const out: Entry[] = [];
  GROUPS.forEach((g, gi) => {
    const fr = lang === "fr" ? FR[gi] : null;
    for (const e of g.entries) {
      if (!CATEGORIES.includes(e.category as Category)) throw new Error(`Unknown category "${e.category}" in ${e.url}`);
      if (e.steps.length === 0 || e.references.length === 0) throw new Error(`Entry needs steps and references: ${e.url}`);
      let slug = slugify(`${e.author.split(/[ ,(]/)[0]}-${e.title}`);
      const n = seen.get(slug) ?? 0;
      seen.set(slug, n + 1);
      if (n) slug = `${slug}-${n + 1}`;

      const t = fr?.entries[e.url];
      if (t?.steps && t.steps.length !== e.steps.length) throw new Error(`French steps don't match English for ${e.url}`);
      if (t?.steps?.some((p) => p.length !== 2)) throw new Error(`French steps must be [title, detail] pairs: ${e.url}`);
      out.push({
        ...e,
        slug,
        group: fr?.group || g.group,
        category: e.category as Category,
        illustration: t?.illustration ?? e.illustration,
        steps: e.steps.map((s, i) => (t?.steps?.[i] ? { ...s, title: t.steps[i][0], detail: t.steps[i][1] } : s)),
        notes: t?.notes ?? e.notes,
        references: e.references.map((r) => ({ ...r, label: lang === "fr" ? labelFr(r.label) : r.label })),
        translated: lang === "en" || !!t,
      });
    }
  });
  return out;
}

const CATALOGS: Record<Lang, Entry[]> = { en: build("en"), fr: build("fr") };
export const getCatalog = (lang: Lang) => CATALOGS[lang];
export const getEntry = (lang: Lang, slug: string) => CATALOGS[lang].find((e) => e.slug === slug);
export const groupNames = (lang: Lang) => GROUPS.map((g, i) => (lang === "fr" && FR[i].group) || g.group);

export function neighboursOf(lang: Lang, slug: string) {
  const list = CATALOGS[lang];
  const i = list.findIndex((e) => e.slug === slug);
  return { prev: list[i - 1], next: list[i + 1], index: i };
}

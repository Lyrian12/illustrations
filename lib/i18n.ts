/** Languages, and every piece of interface text that isn't lesson or catalog content. */
export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

/** Prefix an internal path with the language: ("fr", "/catalog") → "/fr/catalog". */
export const localHref = (lang: Lang, path: string) => `/${lang}${path === "/" ? "" : path}`;

export const UI = {
  en: {
    site: "Illustrations",
    siteDescription: "Learning how MDX works and how to build animated SVG figures, step by step.",
    intro:
      "A small course: how MDX files are compiled, then how to build quiet, animated SVG figures, one step at a time. Every figure on these pages is plain SVG, CSS or canvas.",
    catalogCta: (n: number) => `How ${n} illustrations were built →`,
    catalogCtaText: "Breakdowns of work by design and software engineers, step by step, each with references to the original.",
    lessons: "Lessons",
    explore: "Explore",
    hero: {
      title: "Design vectors at the speed of thought.",
      sub: "Learn the exact process behind beautiful SVG illustrations through easy-to-follow written breakdowns.",
    },
    catalog: "Catalog",
    lessonOf: (i: number, n: number) => `Lesson ${i} of ${n}`,
    theme: { label: "Theme", toggle: "Switch between light and dark mode" },
    github: "Source code on GitHub",
    language: "Language",
    catalogTitle: (n: number) => `How ${n} illustrations were built`,
    catalogIntro:
      "Explanatory illustrations by design engineers, software engineers and studios, each broken down into the steps you would take to build it, with links to the original work, its source code and demos where they exist.",
    catalogHonesty: (steps: number, stated: number, inferred: number) =>
      `Every entry was read from the original page. Of the ${steps} steps, ${stated} are stated by the author; the ${inferred} marked “inferred” are reasoned from what the page shows, because the author doesn't say. Always check the original before relying on a detail.`,
    inferred: "inferred",
    inferredTitle: "Not stated by the author; reasoned from what the page shows.",
    search: "Search titles, authors, techniques (e.g. stroke-dashoffset)",
    searchLabel: "Search the catalog",
    allKinds: "All kinds",
    allSources: "All sources",
    countOf: (a: number, b: number) => `${a} of ${b}`,
    theIllustration: "The illustration",
    seeOriginal: (host: string) => `See the original on ${host} ↗`,
    builtWith: "Built with",
    techniques: "Techniques",
    howBuilt: "How it's built, step by step",
    notes: "Notes",
    references: "References",
    fineprint: (author: string) =>
      `This breakdown summarises ${author}'s work in our own words to help you learn from it. All credit for the illustration goes to its author; read the original for the full explanation.`,
    categories: {
      "explorable-essay": "Explorable essay",
      "ui-component": "UI component",
      diagram: "Diagram",
      "data-viz": "Data visualisation",
      "svg-animation": "SVG animation",
      "3d-scene": "3D scene",
      shader: "Shader",
      process: "Process",
    },
  },
  fr: {
    site: "Illustrations",
    siteDescription: "Comprendre comment fonctionne MDX et construire des figures SVG animées, étape par étape.",
    intro:
      "Un petit cours : comment les fichiers MDX sont compilés, puis comment construire des figures SVG animées et sobres, une étape à la fois. Chaque figure de ces pages est faite en SVG, en CSS ou sur un canvas, rien de plus.",
    catalogCta: (n: number) => `Comment ${n} illustrations ont été construites →`,
    catalogCtaText: "Le travail de design engineers et de développeurs décortiqué étape par étape, avec à chaque fois les références vers l'original.",
    lessons: "Leçons",
    explore: "Explorer",
    hero: {
      title: "Dessinez des vecteurs à la vitesse de la pensée.",
      sub: "Apprenez le processus exact derrière de belles illustrations SVG, grâce à des explications écrites faciles à suivre.",
    },
    catalog: "Catalogue",
    lessonOf: (i: number, n: number) => `Leçon ${i} sur ${n}`,
    theme: { label: "Thème", toggle: "Basculer entre mode clair et mode sombre" },
    github: "Code source sur GitHub",
    language: "Langue",
    catalogTitle: (n: number) => `Comment ${n} illustrations ont été construites`,
    catalogIntro:
      "Des illustrations explicatives de design engineers, de développeurs et de studios, chacune décomposée en étapes de construction, avec les liens vers l'œuvre originale, son code source et ses démos quand ils existent.",
    catalogHonesty: (steps: number, stated: number, inferred: number) =>
      `Chaque fiche a été rédigée à partir de la page originale. Sur les ${steps} étapes, ${stated} sont décrites par l'auteur ; les ${inferred} marquées « déduite » sont reconstituées à partir de ce que montre la page, faute d'explication. Vérifiez toujours l'original avant de vous fier à un détail.`,
    inferred: "déduite",
    inferredTitle: "Non précisé par l'auteur ; déduit de ce que montre la page.",
    search: "Chercher un titre, un auteur, une technique (ex. stroke-dashoffset)",
    searchLabel: "Chercher dans le catalogue",
    allKinds: "Tous les types",
    allSources: "Toutes les sources",
    countOf: (a: number, b: number) => `${a} sur ${b}`,
    theIllustration: "L'illustration",
    seeOriginal: (host: string) => `Voir l'original sur ${host} ↗`,
    builtWith: "Construit avec",
    techniques: "Techniques",
    howBuilt: "Comment elle est construite, étape par étape",
    notes: "Notes",
    references: "Références",
    fineprint: (author: string) =>
      `Cette fiche résume le travail de ${author} avec nos propres mots, pour en apprendre. Tout le mérite de l'illustration revient à son auteur ; lisez l'original pour l'explication complète.`,
    categories: {
      "explorable-essay": "Essai interactif",
      "ui-component": "Composant d'interface",
      diagram: "Schéma",
      "data-viz": "Visualisation de données",
      "svg-animation": "Animation SVG",
      "3d-scene": "Scène 3D",
      shader: "Shader",
      process: "Méthode",
    },
  },
} as const;

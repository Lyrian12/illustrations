/** Languages, and every piece of interface text that isn't lesson or catalog content. */
export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

/** Prefix an internal path with the language: ("fr", "/catalog") → "/fr/catalog". */
export const localHref = (lang: Lang, path: string) => `/${lang}${path === "/" ? "" : path}`;

/** French sets a space before : ; ! ? » and after «, but a line must not break there (same rule in lib/mdx/rehype-lesson.mjs). */
export const unbroken = (text: string) => text.replace(/ (?=[:;!?»])/g, "\u00a0").replace(/« /g, "«\u00a0");

/** "de Sam Rose", but "d'Amit Patel": French drops the "e" before a vowel. */
const de = (name: string) => (/^[aeiouàâéèêëîïôöùûü]/i.test(name) ? `d'${name}` : `de ${name}`);

export const UI = {
  en: {
    site: "Illustrations",
    siteDescription: "Learning how MDX works and how to build animated SVG figures, step by step.",
    intro:
      "In this course, I show you how MDX files are compiled, then how I build my animated SVG figures, one step at a time. Every figure on these pages is plain SVG, CSS or canvas.",
    catalogCta: (n: number) => `How ${n} illustrations were built →`,
    catalogCtaText: "Breakdowns of work by design and software engineers, step by step, each with references to the original.",
    lessons: "Lessons",
    source: { after: "After", by: (author: string) => `by ${author}`, and: "and", own: "Written for this course." },
    lessonsCatalog: {
      title: "Catalog",
      intro:
        "In the lessons, I rebuild a handful of figures. The catalog goes wider: explanatory illustrations by design and software engineers, each broken down into the steps you would take to build it, with links to the original.",
      all: (n: number) => `Explore the ${n} illustrations →`,
    },
    explore: "Explore",
    hero: {
      title: "Design vectors at the speed of thought.",
      sub: "Learn the exact process behind beautiful SVG illustrations through easy-to-follow written breakdowns.",
    },
    install: {
      title: "Design every illustration you want.",
      body: "The process behind these breakdowns, packaged as an agent skill. Install it, describe the figure you have in mind, and let your agent sketch it, structure it, draw its curves and set it in motion.",
      add: "add Lyrian12/skills --skill svg-illustrations",
      runnerGroup: "Package manager",
      copy: "Copy the command",
      copied: "Copied",
    },
    explain: {
      label: "Why Illustration",
      steps: [
        {
          title: "See how it's made, not just how it looks.",
          body: "Every breakdown starts from an empty canvas and adds one idea at a time (the grid, the guides, the shapes, the motion) until the illustration you admired is in front of you, and you know why each line is there.",
        },
        {
          title: "The best explanations hide their process.",
          body: "Interactive essays show the finished figure. The decisions that made it clear are buried in minified code. I read the real SVG, take it apart, and write every step down in plain words.",
        },
        {
          title: "Stop tracing. Start designing.",
          body: "A handful of techniques (paths, dashes, masks, motion along a curve) sit behind almost every illustration. Once you know them, each new figure is a combination you can reason about, and draw yourself.",
        },
      ],
    },
    notFound: {
      meta: "Page not found",
      title: "This path leads nowhere.",
      body: "The page you're looking for doesn't exist, or it has moved.",
      home: "Back to the home page",
      lessons: "See the lessons",
      scene:
        "In the drawing, the 0 of 404 is missing a piece, and a family of green beads is looking for the page: the father with a telescope, the mother with a map, the grandfather by fishing (he only catches a 404), the twins carrying the missing piece, and the baby showing how to close the 0.",
      mend: "Mend the 0: drag its loose end to close it",
      mendedTitle: "Good as new!",
      mendedBody: "It still leads nowhere, but now it goes round and round.",
      again: "Break it again",
    },
    catalog: "Catalog",
    lessonOf: (i: number, n: number) => `Lesson ${i} of ${n}`,
    lesson: {
      length: {
        steps: (n: number, min: number) => `${n} steps, about ${min} minutes`,
        essay: (n: number, min: number) => `${n} parts, about ${min} minutes`,
      },
      plan: "In this lesson",
      next: "Next lesson",
      previous: (title: string) => `Back to ${title}`,
      all: "All the lessons",
      end: { before: "That was the last lesson.", title: "On to the catalog", body: "Many more figures, each broken down into the steps you would take to build it." },
      copy: "Copy the code",
      copied: "Copied",
      start: "Start with the first lesson",
      resume: (n: number) => `Pick up at lesson ${n}`,
      read: "(read)",
    },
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
      `This breakdown summarises ${author}'s work in my own words to help you learn from it. All credit for the illustration goes to its author; read the original for the full explanation.`,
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
      "Dans ce cours, je te montre comment les fichiers MDX sont compilés, puis comment je construis mes figures SVG animées, une étape à la fois. Chaque figure de ces pages est faite en SVG, en CSS ou sur un canvas, rien de plus.",
    catalogCta: (n: number) => `Comment ${n} illustrations ont été construites →`,
    catalogCtaText: "Le travail de design engineers et de développeurs décortiqué étape par étape, avec à chaque fois les références vers l'original.",
    lessons: "Leçons",
    source: { after: "D'après", by: de, and: "et", own: "Écrit pour ce cours." },
    lessonsCatalog: {
      title: "Catalogue",
      intro:
        "Dans les leçons, je refais quelques figures. Le catalogue voit plus large : des illustrations explicatives de design engineers et de développeurs, chacune décomposée en étapes de construction, avec les liens vers l'original.",
      all: (n: number) => `Explorer les ${n} illustrations →`,
    },
    explore: "Explorer",
    hero: {
      title: "Dessine des vecteurs à la vitesse de la pensée.",
      sub: "Apprends le processus exact derrière de belles illustrations SVG, grâce à des explications écrites faciles à suivre.",
    },
    install: {
      title: "Dessine toutes les illustrations que tu veux.",
      body: "La méthode derrière ces explications, réunie dans un skill pour agent. Installe-le, décris la figure que tu imagines, et laisse ton agent l'esquisser, la structurer, tracer ses courbes et la mettre en mouvement.",
      add: "add Lyrian12/skills --skill svg-illustrations",
      runnerGroup: "Gestionnaire de paquets",
      copy: "Copier la commande",
      copied: "Copié",
    },
    explain: {
      label: "Pourquoi Illustration",
      steps: [
        {
          title: "Voir comment c'est fait, pas seulement à quoi ça ressemble.",
          body: "Chaque explication part d'une toile vide et ajoute une idée à la fois (la grille, les repères, les formes, le mouvement) jusqu'à ce que l'illustration que tu admirais soit devant toi, et que tu saches pourquoi chaque trait est là.",
        },
        {
          title: "Les meilleures explications cachent leur méthode.",
          body: "Les essais interactifs montrent la figure terminée. Les décisions qui l'ont rendue claire sont enfouies dans du code minifié. Je lis le vrai SVG, je le démonte, et j'écris chaque étape en mots simples.",
        },
        {
          title: "Arrête de décalquer. Commence à concevoir.",
          body: "Une poignée de techniques (tracés, pointillés, masques, mouvement le long d'une courbe) se cachent derrière presque toutes les illustrations. Quand tu les connais, chaque nouvelle figure devient une combinaison que tu peux raisonner, et dessiner toi-même.",
        },
      ],
    },
    notFound: {
      meta: "Page introuvable",
      title: "Ce tracé ne mène nulle part.",
      body: "La page que tu cherches n'existe pas, ou elle a changé d'adresse.",
      home: "Retour à l'accueil",
      lessons: "Voir les leçons",
      scene:
        "Sur le dessin, il manque un morceau au 0 de 404, et une famille de perles vertes cherche la page : le père à la longue-vue, la mère avec une carte, le grand-père à la pêche (il ne remonte qu'un 404), les jumeaux portent le morceau manquant, et le bébé montre comment refermer le 0.",
      mend: "Réparer le 0 : tire le bout du tracé pour le refermer",
      mendedTitle: "Comme neuf !",
      mendedBody: "Il ne mène toujours nulle part, mais maintenant il tourne rond.",
      again: "Le casser à nouveau",
    },
    catalog: "Catalogue",
    lessonOf: (i: number, n: number) => `Leçon ${i} sur ${n}`,
    lesson: {
      length: {
        steps: (n: number, min: number) => `${n} étapes, ${min} minutes environ`,
        essay: (n: number, min: number) => `${n} parties, ${min} minutes environ`,
      },
      plan: "Dans cette leçon",
      next: "Leçon suivante",
      previous: (title: string) => `Revenir à ${title}`,
      all: "Toutes les leçons",
      end: { before: "C'était la dernière leçon.", title: "Place au catalogue", body: "Bien d'autres figures, chacune décomposée en étapes de construction." },
      copy: "Copier le code",
      copied: "Copié",
      start: "Commencer par la première leçon",
      resume: (n: number) => `Reprendre à la leçon ${n}`,
      read: "(lue)",
    },
    theme: { label: "Thème", toggle: "Basculer entre mode clair et mode sombre" },
    github: "Code source sur GitHub",
    language: "Langue",
    catalogTitle: (n: number) => `Comment ${n} illustrations ont été construites`,
    catalogIntro:
      "Des illustrations explicatives de design engineers, de développeurs et de studios, chacune décomposée en étapes de construction, avec les liens vers l'œuvre originale, son code source et ses démos quand ils existent.",
    catalogHonesty: (steps: number, stated: number, inferred: number) =>
      `Chaque fiche a été rédigée à partir de la page originale. Sur les ${steps} étapes, ${stated} sont décrites par l'auteur ; les ${inferred} marquées « déduite » sont reconstituées à partir de ce que montre la page, faute d'explication. Vérifie toujours l'original avant de te fier à un détail.`,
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
      `Cette fiche résume le travail ${de(author)} avec mes propres mots, pour que tu puisses en apprendre. Tout le mérite de l'illustration revient à son auteur ; lis l'original pour l'explication complète.`,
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

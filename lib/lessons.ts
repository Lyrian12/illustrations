import type { Lang } from "./i18n";

type Text = Record<Lang, string>;

/** The original work a lesson rebuilds: credited, with a link, on the lessons list and on the lesson. */
export type Source = { author: string; title: string; url: string; year?: number };

/**
 * Lesson order. Each slug has content/lessons/en/<slug>.mdx and content/lessons/fr/<slug>.mdx.
 * `sources` is empty only for lessons written for this course from scratch (01, 02, 19, 21).
 */
export const LESSONS: { slug: string; title: Text; blurb: Text; sources: Source[] }[] = [
  { slug: "01-how-mdx-works",
    sources: [],
    title: { en: "How MDX files are built", fr: "Comment les fichiers MDX sont construits" },
    blurb: { en: "From a .mdx file on disk to a React component on the page.", fr: "D'un fichier .mdx sur le disque à un composant React dans la page." } },
  { slug: "02-anatomy-of-a-figure",
    sources: [],
    title: { en: "Anatomy of a figure", fr: "Anatomie d'une figure" },
    blurb: { en: "The frame, the viewBox, the min-width trick and text halos.", fr: "Le cadre, la viewBox, l'astuce de la largeur minimale et les halos de texte." } },
  { slug: "03-paywall-and-free",
    sources: [{ author: "Raphael Salaja", title: "Information Should Be Free", url: "https://www.raphaelsalaja.com/library/information-should-be-free", year: 2026 }],
    title: { en: "Paywall and Free, step by step", fr: "Payant et gratuit, étape par étape" },
    blurb: { en: "Lanes, a wall, and dots that move at the same speed.", fr: "Des couloirs, un mur et des points qui avancent à la même vitesse." } },
  { slug: "04-copies-spreading",
    sources: [{ author: "Raphael Salaja", title: "Information Should Be Free", url: "https://www.raphaelsalaja.com/library/information-should-be-free", year: 2026 }],
    title: { en: "Copies Spreading, step by step", fr: "Copies qui se propagent, étape par étape" },
    blurb: { en: "A binary tree drawn with pathLength and staggered waves.", fr: "Un arbre binaire dessiné avec pathLength et des vagues décalées." } },
  { slug: "05-wallet-states",
    sources: [{ author: "Raphael Salaja", title: "Family Wallet", url: "https://www.raphaelsalaja.com/work/family-wallet", year: 2025 }],
    title: { en: "Wallet States, step by step", fr: "États du portefeuille, étape par étape" },
    blurb: { en: "A UI schematic built from five primitives.", fr: "Un schéma d'interface construit avec cinq primitives." } },
  { slug: "06-extracting-from-a-live-site",
    sources: [{ author: "Raphael Salaja", title: "raphaelsalaja.com", url: "https://www.raphaelsalaja.com" }],
    title: { en: "Extracting from a live site", fr: "Extraire depuis un site en ligne" },
    blurb: { en: "Read the real SVG and CSS instead of tracing screenshots.", fr: "Lire le vrai SVG et le vrai CSS au lieu de décalquer des captures." } },
  { slug: "07-round-robin",
    sources: [{ author: "Sam Rose", title: "Load Balancing", url: "https://samwho.dev/load-balancing/", year: 2023 }],
    title: { en: "Round Robin, step by step", fr: "Round robin, étape par étape" },
    blurb: { en: "Curved routes, <animateMotion>, one shared clock.", fr: "Trajets courbes, <animateMotion>, une horloge commune." } },
  { slug: "08-hash-buckets",
    sources: [{ author: "Sam Rose", title: "Hashing", url: "https://samwho.dev/hashing/", year: 2023 }],
    title: { en: "Hash Buckets, step by step", fr: "Compartiments de hachage, étape par étape" },
    blurb: { en: "A data-driven grid, a slider and two hash functions.", fr: "Une grille pilotée par les données, un curseur et deux fonctions de hachage." } },
  { slug: "09-bloom-filter",
    sources: [{ author: "Sam Rose", title: "Bloom Filters", url: "https://samwho.dev/bloom-filters/", year: 2024 }],
    title: { en: "Bloom Filter, step by step", fr: "Filtre de Bloom, étape par étape" },
    blurb: { en: "32 bits, three hashes, live input and maths you can check.", fr: "32 bits, trois hachages, une saisie en direct et des maths que tu peux vérifier." } },
  { slug: "10-line-on-a-grid",
    sources: [{ author: "Amit Patel", title: "Line drawing on a grid", url: "https://www.redblobgames.com/grids/line-drawing/", year: 2014 }],
    title: { en: "Line on a Grid, step by step", fr: "Ligne sur une grille, étape par étape" },
    blurb: { en: "Draggable handles, screen-to-SVG coordinates, rasterising.", fr: "Poignées déplaçables, coordonnées écran vers SVG, rastérisation." } },
  { slug: "11-gears",
    sources: [{ author: "Bartosz Ciechanowski", title: "Gears", url: "https://ciechanow.ski/gears/", year: 2020 }],
    title: { en: "Gears, step by step", fr: "Engrenages, étape par étape" },
    blurb: { en: "Teeth from polar coordinates, meshing, rotation in ratio.", fr: "Des dents en coordonnées polaires, l'engrènement, une rotation proportionnelle." } },
  { slug: "12-shuffle-bias",
    sources: [{ author: "Mike Bostock", title: "Visualizing Algorithms", url: "https://bost.ocks.org/mike/algorithms/", year: 2014 }],
    title: { en: "Shuffle Bias, step by step", fr: "Biais de mélange, étape par étape" },
    blurb: { en: "A matrix, 20,000 shuffles and a diverging colour scale.", fr: "Une matrice, 20 000 mélanges et une échelle de couleurs divergente." } },
  { slug: "13-reservoir-sampling",
    sources: [{ author: "Sam Rose", title: "Reservoir Sampling", url: "https://samwho.dev/reservoir-sampling/", year: 2025 }],
    title: { en: "Reservoir Sampling, step by step", fr: "Échantillonnage par réservoir, étape par étape" },
    blurb: { en: "A step-through simulation and a 10,000-run histogram.", fr: "Une simulation pas à pas et un histogramme sur 10 000 tirages." } },
  { slug: "14-segregation",
    sources: [{ author: "Vi Hart, Nicky Case", title: "Parable of the Polygons", url: "https://ncase.me/polygons/", year: 2014 }],
    title: { en: "Segregation, step by step", fr: "Ségrégation, étape par étape" },
    blurb: { en: "Residents, one rule, and a metric over time.", fr: "Des habitants, une règle et une mesure dans le temps." } },
  { slug: "15-compositing",
    sources: [{ author: "Bartosz Ciechanowski", title: "Alpha Compositing", url: "https://ciechanow.ski/alpha-compositing/", year: 2019 }],
    title: { en: "Compositing, step by step", fr: "Composition, étape par étape" },
    blurb: { en: "The first canvas figure: device pixels, offscreen canvases, hit-testing.", fr: "La première figure sur canvas : pixels physiques, canvas hors écran, détection du pointeur." } },
  { slug: "16-image-kernels",
    sources: [{ author: "Victor Powell", title: "Image Kernels explained visually", url: "https://setosa.io/ev/image-kernels/" }],
    title: { en: "Image Kernels, step by step", fr: "Noyaux d'image, étape par étape" },
    blurb: { en: "Convolution as a weighted sum, with linked hover views.", fr: "La convolution comme somme pondérée, avec des vues liées au survol." } },
  { slug: "17-epicycles",
    sources: [{ author: "Bartosz Ciechanowski", title: "Sound", url: "https://ciechanow.ski/sound/", year: 2022 }, { author: "Jack Schaedler", title: "Circles, Sines and Signals", url: "https://jackschaedler.github.io/circles-sines-signals/" }],
    title: { en: "Epicycles, step by step", fr: "Épicycles, étape par étape" },
    blurb: { en: "A requestAnimationFrame loop builds a square wave from circles.", fr: "Une boucle requestAnimationFrame construit un signal carré avec des cercles." } },
  { slug: "18-visibility",
    sources: [{ author: "Amit Patel", title: "2D Visibility", url: "https://www.redblobgames.com/articles/visibility/", year: 2012 }],
    title: { en: "2D Visibility, step by step", fr: "Visibilité 2D, étape par étape" },
    blurb: { en: "Ray casting, intersections and a polygon of light.", fr: "Lancer de rayons, intersections et un polygone de lumière." } },
  { slug: "19-landing-illustrations",
    sources: [],
    title: { en: "The landing page illustrations, step by step", fr: "Les illustrations du landing page, étape par étape" },
    blurb: { en: "Eight drawings, one stroke language: dashes, masks, SMIL, isometric sheets, a shared clock.", fr: "Huit dessins, un seul langage de trait : tirets, masques, SMIL, feuilles isométriques, une horloge commune." } },
  { slug: "20-landing-structure",
    sources: [{ author: "Raphael Salaja", title: "Pond", url: "https://pond.raphaelsalaja.com" }],
    title: { en: "How the landing page is built", fr: "Comment le landing page est construit" },
    blurb: { en: "Rails, rules and rings: the frame, its margins, paddings and grids, measured.", fr: "Rails, règles et anneaux : le cadre, ses marges, ses paddings et ses grilles, mesurés." } },
  { slug: "21-motion-video",
    sources: [],
    title: { en: "A motion video from a live page", fr: "Un film de motion design à partir d'une vraie page" },
    blurb: { en: "A storyboard, two clocks, a virtual camera and synthesised sound: the 404 page, filmed frame by frame.", fr: "Un storyboard, deux horloges, une caméra virtuelle et un son synthétisé : la page 404, filmée image par image." } },
];

/** The course in four parts, for the lessons list. */
export const PARTS: { id: string; title: Text; blurb: Text; lessons: typeof LESSONS }[] = [
  { id: "basics",
    title: { en: "The basics", fr: "Les bases" },
    blurb: { en: "The file, the frame around a figure, and the first animations, in plain CSS.", fr: "Le fichier, le cadre d'une figure, et les premières animations, en CSS." },
    lessons: LESSONS.slice(0, 6) },
  { id: "answering",
    title: { en: "Figures that answer", fr: "Des figures qui répondent" },
    blurb: { en: "A slider, a word to type, a handle to drag: you take part.", fr: "Un curseur, un mot à taper, une poignée à déplacer : tu entres dans la figure." },
    lessons: LESSONS.slice(6, 12) },
  { id: "algorithms",
    title: { en: "Watching an algorithm work", fr: "Regarder un algorithme travailler" },
    blurb: { en: "The real thing runs on the page, and the drawing shows what it does.", fr: "Le vrai calcul tourne dans la page, et le dessin montre ce qu'il fait." },
    lessons: LESSONS.slice(12, 18) },
  { id: "this-site",
    title: { en: "This site, taken apart", fr: "Ce site, démonté" },
    blurb: { en: "The home page's drawings, the frame they sit in, and a film shot from its 404 page.", fr: "Les dessins de l'accueil, le cadre qui les porte, et un film tourné dans sa page 404." },
    lessons: LESSONS.slice(18) },
];

/** "Round robin, étape par étape" → "Round robin": where sixteen lessons sit side by side, once is enough. */
export const shortTitle = (l: { title: Text }, lang: Lang) => l.title[lang].replace(/, (step by step|étape par étape)$/, "");

export function neighbours(slug: string) {
  const i = LESSONS.findIndex((l) => l.slug === slug);
  return { index: i, prev: LESSONS[i - 1], next: LESSONS[i + 1] };
}

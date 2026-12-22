# Illustrations

[![Watch the introduction film: from the home page to the lessons, in 55 seconds](public/films/intro-en.jpg)](https://illustrationsgallery.vercel.app/films/intro-en.mp4)

*Click the picture to watch the film, with sound. It also exists [in French](https://illustrationsgallery.vercel.app/films/intro-fr.mp4).*

The best explanations hide their process. Interactive essays show the finished figure, and the
decisions that made it clear are buried in minified code. I read the real SVG, take it apart, and
write every step down in plain words.

This is the source of **[illustrationsgallery.vercel.app](https://illustrationsgallery.vercel.app)**:
twenty-one lessons and a catalog, in English and in French. Every figure is plain SVG, CSS or canvas.

```bash
bun install
bun run dev        # http://localhost:3000
```

## The lessons

Most of them rebuild one figure, from an empty `viewBox` to the finished drawing, one `step` at a
time: what you see along the way is always the real component. Each figure is my own drawing of the
technique, credited to the work that inspired it.

### The basics

The file, the frame around a figure, and the first animations, in plain CSS.

1. [How MDX files are built](https://illustrationsgallery.vercel.app/en/lessons/01-how-mdx-works). From a `.mdx` file on disk to a React component on the page.
2. [Anatomy of a figure](https://illustrationsgallery.vercel.app/en/lessons/02-anatomy-of-a-figure). The frame, the `viewBox`, the min-width trick and text halos.
3. [Paywall and Free](https://illustrationsgallery.vercel.app/en/lessons/03-paywall-and-free). Lanes, a wall, and dots that move at the same speed. After [Information Should Be Free](https://www.raphaelsalaja.com/library/information-should-be-free) by Raphael Salaja.
4. [Copies Spreading](https://illustrationsgallery.vercel.app/en/lessons/04-copies-spreading). A binary tree drawn with `pathLength` and staggered waves. After [Information Should Be Free](https://www.raphaelsalaja.com/library/information-should-be-free) by Raphael Salaja.
5. [Wallet States](https://illustrationsgallery.vercel.app/en/lessons/05-wallet-states). A UI schematic built from five primitives. After [Family Wallet](https://www.raphaelsalaja.com/work/family-wallet) by Raphael Salaja.
6. [Extracting from a live site](https://illustrationsgallery.vercel.app/en/lessons/06-extracting-from-a-live-site). Read the real SVG and CSS instead of tracing screenshots. After [raphaelsalaja.com](https://www.raphaelsalaja.com) by Raphael Salaja.

### Figures that answer

A slider, a word to type, a handle to drag: you take part.

7. [Round Robin](https://illustrationsgallery.vercel.app/en/lessons/07-round-robin). Curved routes, `<animateMotion>`, one shared clock. After [Load Balancing](https://samwho.dev/load-balancing/) by Sam Rose.
8. [Hash Buckets](https://illustrationsgallery.vercel.app/en/lessons/08-hash-buckets). A data-driven grid, a slider and two hash functions. After [Hashing](https://samwho.dev/hashing/) by Sam Rose.
9. [Bloom Filter](https://illustrationsgallery.vercel.app/en/lessons/09-bloom-filter). 32 bits, three hashes, live input and maths you can check. After [Bloom Filters](https://samwho.dev/bloom-filters/) by Sam Rose.
10. [Line on a Grid](https://illustrationsgallery.vercel.app/en/lessons/10-line-on-a-grid). Draggable handles, screen-to-SVG coordinates, rasterising. After [Line drawing on a grid](https://www.redblobgames.com/grids/line-drawing/) by Amit Patel.
11. [Gears](https://illustrationsgallery.vercel.app/en/lessons/11-gears). Teeth from polar coordinates, meshing, rotation in ratio. After [Gears](https://ciechanow.ski/gears/) by Bartosz Ciechanowski.
12. [Shuffle Bias](https://illustrationsgallery.vercel.app/en/lessons/12-shuffle-bias). A matrix, 20,000 shuffles and a diverging colour scale. After [Visualizing Algorithms](https://bost.ocks.org/mike/algorithms/) by Mike Bostock.

### Watching an algorithm work

The real thing runs on the page, and the drawing shows what it does.

13. [Reservoir Sampling](https://illustrationsgallery.vercel.app/en/lessons/13-reservoir-sampling). A step-through simulation and a 10,000-run histogram. After [Reservoir Sampling](https://samwho.dev/reservoir-sampling/) by Sam Rose.
14. [Segregation](https://illustrationsgallery.vercel.app/en/lessons/14-segregation). Residents, one rule, and a metric over time. After [Parable of the Polygons](https://ncase.me/polygons/) by Vi Hart and Nicky Case.
15. [Compositing](https://illustrationsgallery.vercel.app/en/lessons/15-compositing). The first canvas figure: device pixels, offscreen canvases, hit-testing. After [Alpha Compositing](https://ciechanow.ski/alpha-compositing/) by Bartosz Ciechanowski.
16. [Image Kernels](https://illustrationsgallery.vercel.app/en/lessons/16-image-kernels). Convolution as a weighted sum, with linked hover views. After [Image Kernels explained visually](https://setosa.io/ev/image-kernels/) by Victor Powell.
17. [Epicycles](https://illustrationsgallery.vercel.app/en/lessons/17-epicycles). A `requestAnimationFrame` loop builds a square wave from circles. After [Sound](https://ciechanow.ski/sound/) by Bartosz Ciechanowski and [Circles, Sines and Signals](https://jackschaedler.github.io/circles-sines-signals/) by Jack Schaedler.
18. [2D Visibility](https://illustrationsgallery.vercel.app/en/lessons/18-visibility). Ray casting, intersections and a polygon of light. After [2D Visibility](https://www.redblobgames.com/articles/visibility/) by Amit Patel.

### This site, taken apart

The home page's drawings, the frame they sit in, and a film shot from its 404 page.

19. [The landing page illustrations](https://illustrationsgallery.vercel.app/en/lessons/19-landing-illustrations). Eight drawings, one stroke language: dashes, masks, SMIL, isometric sheets, a shared clock.
20. [How the landing page is built](https://illustrationsgallery.vercel.app/en/lessons/20-landing-structure). Rails, rules and rings: the frame, its margins, paddings and grids, measured. After [Pond](https://pond.raphaelsalaja.com) by Raphael Salaja.
21. [A motion video from a live page](https://illustrationsgallery.vercel.app/en/lessons/21-motion-video). A storyboard, two clocks, a virtual camera and synthesised sound: the 404 page, filmed frame by frame.

## The two films

`public/films/` holds two films, in English and in French. I didn't draw anything in editing software:
a script opens the real pages, moves a camera over them and photographs them one picture at a time.
The sound is written in code too.

- **The introduction** (55 seconds) goes from the home page to the lessons. I cut it on its own music,
  and both are written in beats: the picture in `scripts/intro/storyboard.ts`, the music in
  `scripts/intro/sound.ts`. The band is the [TimGM6mb](https://timbrechbill.com/saxguru/Timidity.php)
  sound bank (`SOUNDFONT=file`), the shouts are cut out of the voices of alsa-utils (`VOICES=folder`).
- **The film of the 404 page** (36 seconds) is taken apart in
  [lesson 21](https://illustrationsgallery.vercel.app/en/lessons/21-motion-video).

To film them again, you need Google Chrome, ffmpeg and the site running:

```bash
bun run build && bun run start     # in one terminal
bun run intro -- --lang en         # in another: the introduction
bun run film -- --lang en          # or the 404 page
```

## Catalog: how 112 illustrations were built

[The catalog](https://illustrationsgallery.vercel.app/en/catalog) breaks down explanatory
illustrations by design and software engineers (Josh W. Comeau, Bartosz Ciechanowski, Sam Rose, Amit
Patel, Maxime Heckel, Emil Kowalski, Rauno Freiberg, Nicky Case, Mike Bostock, Bret Victor, Distill,
Codrops authors, and the GitHub, Stripe, Shopify, Linear and Vercel teams). Each entry has what the
illustration teaches, what it's built with, 4–6 build steps, and references to the original article,
source code and demos.

- Data: `data/catalog/*.json`, one file per source group; loaded and validated by `lib/catalog.ts`.
- Every entry was read from the original page. Steps the author doesn't spell out are flagged
  `"inferred": true` and shown with an *inferred* badge.
- Breakdowns are summaries in my own words. Credit belongs to the original authors; read the
  originals for the full explanation.

## See the MDX compiler at work

```bash
bun run inspect content/example.mdx          # every stage: mdast → hast → JavaScript
bun run inspect content/example.mdx js       # just the compiled module
bun run inspect content/lessons/en/03-paywall-and-free.mdx mdast
```

## Where things are

```
content/lessons/{en,fr}/ one .mdx file per lesson and per language
data/catalog/            the entries of the catalog
app/[lang]/              the pages: home, lessons, catalog
app/global-not-found.tsx the 404 page
app/globals.css          the colours, the frame, the home page
app/lessons.css          the look of the lessons and of their list
components/figures/      Figure frame, Grid overlay, one component per figure (each takes a `step` prop)
  figure.module.css        every style and keyframe
components/landing/      the drawings of the home page
components/not-found/    the 404 page: a broken path you mend, the bead that falls off it, its family
components/lesson/       plan, sources, code blocks, end of a lesson, reading progress
lib/lessons.ts           the lessons in order, their sources, and the parts of the course
lib/i18n.ts              every word of the interface, in both languages
lib/mdx/                 the two build plugins:
  remark-prettier.mjs      formats the code blocks
  rehype-lesson.mjs        groups a lesson into bands (a step beside its figure), finds its plan
next.config.mjs          @next/mdx: .mdx files become modules; the remark and rehype plugins
mdx-components.tsx       overrides for markdown elements + global components (<Note>)
proxy.ts                 sends each visitor to their language
scripts/intro/           films the introduction
scripts/film/            films the 404 page
scripts/inspect-mdx.mjs  prints the MDX pipeline stages for any file
```

A lesson is plain markdown: a title, an introduction, then one `##` section per step with its figure.
Nothing in the text says how it is laid out: a section that holds exactly one figure gets it on the
side, where it stays in sight while the text goes by.

## Licence

[MIT](LICENSE): take the code, change it, use it in your own work. What I borrowed keeps its own
licence: the [Allo](https://allo.joshpuckett.me) typeface by Josh Puckett (SIL Open Font License), and
the sound bank and the voices you hear in the introduction film. The works that inspired the figures
belong to their authors; the links are in the lessons.

/** Lesson order. Each slug is a folder under app/lessons/ containing page.mdx. */
export const LESSONS = [
  { slug: "01-how-mdx-works", title: "How MDX files are built", blurb: "From a .mdx file on disk to a React component on the page." },
  { slug: "02-anatomy-of-a-figure", title: "Anatomy of a figure", blurb: "The frame, the viewBox, the min-width trick and text halos." },
  { slug: "03-paywall-and-free", title: "Paywall and Free, step by step", blurb: "Lanes, a wall, and dots that move at the same speed." },
  { slug: "04-copies-spreading", title: "Copies Spreading, step by step", blurb: "A binary tree drawn with pathLength and staggered waves." },
  { slug: "05-wallet-states", title: "Wallet States, step by step", blurb: "A UI schematic built from five primitives." },
  { slug: "06-extracting-from-a-live-site", title: "Extracting from a live site", blurb: "Read the real SVG and CSS instead of tracing screenshots." },
  { slug: "07-round-robin", title: "Round Robin, step by step", blurb: "Curved routes, <animateMotion>, one shared clock. After Sam Rose." },
  { slug: "08-hash-buckets", title: "Hash Buckets, step by step", blurb: "A data-driven grid, a slider and two hash functions. After Sam Rose." },
  { slug: "09-bloom-filter", title: "Bloom Filter, step by step", blurb: "32 bits, three hashes, live input and honest maths. After Sam Rose." },
  { slug: "10-line-on-a-grid", title: "Line on a Grid, step by step", blurb: "Draggable handles, screen-to-SVG coordinates, rasterising. After Amit Patel." },
  { slug: "11-gears", title: "Gears, step by step", blurb: "Teeth from polar coordinates, meshing, rotation in ratio. After Bartosz Ciechanowski." },
  { slug: "12-shuffle-bias", title: "Shuffle Bias, step by step", blurb: "A matrix, 20,000 shuffles and a diverging colour scale. After Mike Bostock." },
  { slug: "13-reservoir-sampling", title: "Reservoir Sampling, step by step", blurb: "A step-through simulation and a 10,000-run histogram. After Sam Rose." },
  { slug: "14-segregation", title: "Segregation, step by step", blurb: "Agents, one rule, and a metric over time. After Vi Hart & Nicky Case." },
  { slug: "15-compositing", title: "Compositing, step by step", blurb: "The first canvas figure: device pixels, offscreen canvases, hit-testing. After Bartosz Ciechanowski." },
  { slug: "16-image-kernels", title: "Image Kernels, step by step", blurb: "Convolution as a weighted sum, with linked hover views. After Victor Powell." },
  { slug: "17-epicycles", title: "Epicycles, step by step", blurb: "A requestAnimationFrame loop builds a square wave from circles. After Ciechanowski & Jack Schaedler." },
  { slug: "18-visibility", title: "2D Visibility, step by step", blurb: "Ray casting, intersections and a polygon of light. After Amit Patel." },
] as const;

export function neighbours(slug: string) {
  const i = LESSONS.findIndex((l) => l.slug === slug);
  return { index: i, prev: LESSONS[i - 1], next: LESSONS[i + 1] };
}

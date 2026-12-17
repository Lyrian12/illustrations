/** Lesson order. Each slug is a folder under app/lessons/ containing page.mdx. */
export const LESSONS = [
  { slug: "01-how-mdx-works", title: "How MDX files are built", blurb: "From a .mdx file on disk to a React component on the page." },
  { slug: "02-anatomy-of-a-figure", title: "Anatomy of a figure", blurb: "The frame, the viewBox, the min-width trick and text halos." },
  { slug: "03-paywall-and-free", title: "Paywall and Free, step by step", blurb: "Lanes, a wall, and dots that move at the same speed." },
  { slug: "04-copies-spreading", title: "Copies Spreading, step by step", blurb: "A binary tree drawn with pathLength and staggered waves." },
  { slug: "05-wallet-states", title: "Wallet States, step by step", blurb: "A UI schematic built from five primitives." },
  { slug: "06-extracting-from-a-live-site", title: "Extracting from a live site", blurb: "Read the real SVG and CSS instead of tracing screenshots." },
] as const;

export function neighbours(slug: string) {
  const i = LESSONS.findIndex((l) => l.slug === slug);
  return { index: i, prev: LESSONS[i - 1], next: LESSONS[i + 1] };
}

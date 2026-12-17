import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let .md / .mdx files be routes (app/**/page.mdx) and importable modules.
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
};

const withMDX = createMDX({
  options: {
    // Plugins are passed as strings so Turbopack (Rust) can load them.
    remarkPlugins: ["remark-gfm"], // tables, strikethrough, task lists
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);

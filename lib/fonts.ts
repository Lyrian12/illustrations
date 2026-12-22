import localFont from "next/font/local";

/**
 * Allo by Josh Puckett (SIL Open Font License 1.1, npm "allo-font", https://allo.joshpuckett.me).
 * The "Friendly" variable file: every weight 100–900 in one 385 KB file, roundness fixed at 50
 * (the full file with an adjustable "ROND" axis is 950 KB). Plus the regular oblique for <em>.
 * next/font self-hosts and preloads it, and sizes a fallback to match so text doesn't jump.
 *
 * Shared by the two files that render <html>: app/[lang]/layout.tsx and app/global-not-found.tsx.
 */
export const allo = localFont({
  src: [
    { path: "../node_modules/allo-font/fonts/webfonts/AlloVariableFriendly.woff2", weight: "100 900", style: "normal" },
    { path: "../node_modules/allo-font/fonts/webfonts/Allo-Oblique.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-allo",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

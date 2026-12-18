import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteHeader from "@/components/site/SiteHeader";
import { THEME_SCRIPT } from "@/components/site/ThemeSwitch";
import { LANGS, UI, isLang } from "@/lib/i18n";

/**
 * Allo by Josh Puckett (SIL Open Font License 1.1, npm "allo-font", https://allo.joshpuckett.me).
 * The "Friendly" variable file: every weight 100–900 in one 385 KB file, roundness fixed at 50
 * (the full file with an adjustable "ROND" axis is 950 KB). Plus the regular oblique for <em>.
 * next/font self-hosts and preloads it, and sizes a fallback to match so text doesn't jump.
 */
const allo = localFont({
  src: [
    { path: "../../node_modules/allo-font/fonts/webfonts/AlloVariableFriendly.woff2", weight: "100 900", style: "normal" },
    { path: "../../node_modules/allo-font/fonts/webfonts/Allo-Oblique.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-allo",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** The root layout lives under [lang] so <html lang> is right for every page. */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false; // /de, /xx … are 404s

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = isLang(lang) ? UI[lang] : UI.en;
  return {
    title: { default: t.site, template: `%s · ${t.site}` },
    description: t.siteDescription,
    alternates: { languages: { en: "/en", fr: "/fr" } },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    // data-theme is set by THEME_SCRIPT before React hydrates, hence suppressHydrationWarning
    <html lang={lang} className={allo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <SiteHeader lang={lang} />
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteHeader from "@/components/site/SiteHeader";
import { THEME_SCRIPT } from "@/components/site/ThemeSwitch";
import { LANGS, UI, isLang } from "@/lib/i18n";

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
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <SiteHeader lang={lang} />
        <main className="page">{children}</main>
      </body>
    </html>
  );
}

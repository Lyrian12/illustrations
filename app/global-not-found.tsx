import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import "./globals.css";
import BrokenPath from "@/components/not-found/BrokenPath";
import s from "@/components/not-found/not-found.module.css";
import SiteHeader from "@/components/site/SiteHeader";
import { THEME_SCRIPT } from "@/components/site/ThemeSwitch";
import { allo } from "@/lib/fonts";
import { DEFAULT_LANG, UI, isLang, localHref, type Lang } from "@/lib/i18n";

/**
 * The 404 page, for every URL that matches no page: /fr/nope, /en/lessons/nope, /de…
 * It is rendered outside app/[lang]/layout.tsx, so it brings its own <html>, styles, font and header
 * (see experimental.globalNotFound in next.config.mjs).
 */

/** The language in the URL, passed on by proxy.ts (URLs with a file extension skip the proxy). */
async function requestLang(): Promise<Lang> {
  const lang = (await headers()).get("x-lang") ?? "";
  return isLang(lang) ? lang : DEFAULT_LANG;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = UI[await requestLang()];
  return { title: `${t.notFound.meta} · ${t.site}`, description: t.notFound.body };
}

export default async function GlobalNotFound() {
  const lang = await requestLang();
  const t = UI[lang].notFound;
  return (
    // data-theme is set by THEME_SCRIPT before React hydrates, hence suppressHydrationWarning
    <html lang={lang} className={allo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <SiteHeader lang={lang} />
        <main className={s.page}>
          <BrokenPath />
          <h1 className={s.title}>{t.title}</h1>
          <p className={s.body}>{t.body}</p>
          <div className={s.actions}>
            <Link href={localHref(lang, "/")} className="button button--primary">{t.home}</Link>
            <Link href={localHref(lang, "/lessons")} className="button">{t.lessons}</Link>
          </div>
        </main>
      </body>
    </html>
  );
}

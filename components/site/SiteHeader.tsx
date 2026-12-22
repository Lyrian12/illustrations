"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeSwitch from "./ThemeSwitch";
import Logo from "./Logo";
import { LANGS, UI, localHref, type Lang } from "@/lib/i18n";

export const REPO_URL = "https://github.com/Lyrian12/illustrations";

/**
 * Top bar: the logo on the left; on the right the language, GitHub, then Explore on the landing page
 * or the theme toggle everywhere else. The lessons add a link back to their list.
 *
 * On the landing page it is "framed": fixed to the top, full width, and part of the page's
 * construction drawing — the two rails run through it, its bottom rule crosses them, and a small
 * ring marks each crossing (see "Frame" in globals.css). The lessons are drawn in the same frame, but
 * there the header scrolls away: the page belongs to the reading. In the catalog it sits above the
 * column.
 */
export default function SiteHeader({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const pathname = usePathname() ?? `/${lang}`;
  // Same page, other language: swap the first path segment.
  const inLang = (l: Lang) => pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${l}`);
  const landing = pathname === `/${lang}`;
  const course = pathname.startsWith(`/${lang}/lessons`);
  const framed = landing || course;

  return (
    <header className={`site-header${framed ? " site-header--framed" : ""}${course ? " site-header--course" : ""}`}>
      <div className="site-header-inner">
        <Link href={localHref(lang, "/")} className="site-name">
          <Logo />
        </Link>
        <nav>
          {course && (
            <Link href={localHref(lang, "/lessons")} className="site-link" aria-current={pathname === `/${lang}/lessons` ? "page" : undefined}>
              {t.lessons}
            </Link>
          )}
          <div className="segmented" role="group" aria-label={t.language}>
            {LANGS.map((l) => (
              <Link
                key={l}
                href={inLang(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? "true" : undefined}
                // remember the choice, so "/" sends this reader to it next time (see proxy.ts)
                onClick={() => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; }}
              >
                {l.toUpperCase()}
              </Link>
            ))}
          </div>
          <a href={REPO_URL} className="icon-button" target="_blank" rel="noreferrer" aria-label={t.github} title={t.github}>
            <svg className="icon icon-fill" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8Z" />
            </svg>
          </a>
          {/* Explore leads into the lessons: only the landing page needs it */}
          {landing && (
            <Link href={localHref(lang, "/lessons")} className="button button--primary button--small">
              {t.explore}
            </Link>
          )}
          {/* the landing page is always white; the toggle lives in the tutorials */}
          {!landing && <ThemeSwitch label={t.theme.toggle} />}
        </nav>
      </div>
      {framed && (
        <>
          <span className="joint joint--start" aria-hidden="true" />
          <span className="joint joint--end" aria-hidden="true" />
        </>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeSwitch from "./ThemeSwitch";
import { LANGS, UI, localHref, type Lang } from "@/lib/i18n";

/** Top bar: site name, catalog link, language switch, theme switch. */
export default function SiteHeader({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const pathname = usePathname() ?? `/${lang}`;
  // Same page, other language: swap the first path segment.
  const inLang = (l: Lang) => pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${l}`);

  return (
    <header className="site-header">
      <Link href={localHref(lang, "/")} className="site-name">{t.site}</Link>
      <nav>
        <Link href={localHref(lang, "/catalog")}>{t.catalog}</Link>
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
        <ThemeSwitch labels={t.theme} />
      </nav>
    </header>
  );
}

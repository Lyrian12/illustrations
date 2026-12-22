import { NextResponse, type NextRequest } from "next/server";

/*
 * Every page lives under /en or /fr. A request without a language prefix ("/", "/catalog")
 * is redirected to the reader's language: the one they picked before (cookie), else the first
 * supported language in their browser's Accept-Language header, else English.
 *
 * A request that has its prefix goes through, with the language in an "x-lang" header: the 404 page
 * (app/global-not-found.tsx) gets no params, so that is how it knows which language to speak.
 */
const LANGS = ["en", "fr"];

function preferred(req: NextRequest) {
  const chosen = req.cookies.get("lang")?.value;
  if (chosen && LANGS.includes(chosen)) return chosen;

  // "fr-FR,fr;q=0.9,en;q=0.8" → [{lang: "fr", q: 1}, {lang: "fr", q: 0.9}, {lang: "en", q: 0.8}]
  const ranked = (req.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q.split("=")[1]) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return ranked.find((r) => LANGS.includes(r.lang))?.lang ?? "en";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const lang = LANGS.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (lang) {
    const headers = new Headers(req.headers);
    headers.set("x-lang", lang);
    return NextResponse.next({ request: { headers } });
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${preferred(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

// Skip Next internals, generated icons without an extension (app/apple-icon.tsx), and files
// with an extension (icons, images…).
export const config = { matcher: ["/((?!_next|apple-icon|.*\\..*).*)"] };

import createMiddleware from "next-intl/middleware";
import {NextResponse, type NextRequest} from "next/server";
import {routing} from "./i18n/routing";
import {findRedirect} from "./lib/redirects";

const intlMiddleware = createMiddleware(routing);

/**
 * 1. Redirects managed in the Studio (old URLs → new pages), as a single 301/302.
 * 2. Trailing slashes: /en/about/ → /en/about (301). next.config.ts turns off Next's own
 *    trailing-slash 308 so old URLs like /en/about-us/ resolve in one hop, not two.
 * 3. Everything else: next-intl. It adds the language prefix (/ → /en) and serves the
 *    German URLs from the English route folders (/de/loesungen/x → (pages)/solutions/[slug]).
 */
export default async function proxy(request: NextRequest) {
  const {pathname, search} = request.nextUrl;

  const redirect = await findRedirect(pathname);
  if (redirect) {
    const target = new URL(redirect.destination, request.url);
    if (target.origin === request.nextUrl.origin) target.search = search;
    return NextResponse.redirect(target, redirect.status);
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    // Plain URL: a cloned nextUrl would add the trailing slash back
    const url = new URL(request.url);
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 301);
  }

  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except
  // - API routes, Next internals and Vercel internals
  // - the embedded Sanity Studio
  // - files with an extension (e.g. favicon.ico)
  matcher: "/((?!api|_next|_vercel|studio|.*\\..*).*)",
};

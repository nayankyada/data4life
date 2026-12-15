import createMiddleware from "next-intl/middleware";
import {routing} from "./i18n/routing";

// Step 4 adds the Sanity-managed 301 redirects in front of this.
export default createMiddleware(routing);

export const config = {
  // Match all pathnames except
  // - API routes, Next internals and Vercel internals
  // - the embedded Sanity Studio
  // - files with an extension (e.g. favicon.ico)
  matcher: "/((?!api|_next|_vercel|studio|.*\\..*).*)",
};

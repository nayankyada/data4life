/**
 * Site-wide SEO settings from the environment. No Next/Sanity imports.
 */

/** Absolute site URL, used for canonical links, the sitemap and structured data. */
export const siteUrl = (process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

/**
 * Only the live site may be indexed. On Vercel, preview deployments are blocked
 * (VERCEL_ENV), elsewhere anything that is not a production build (e.g. `pnpm dev`).
 * SITE_INDEXING=false blocks a production build too, e.g. on a staging server.
 */
export const isIndexable =
  process.env.SITE_INDEXING !== "false" &&
  (process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === "production"
    : process.env.NODE_ENV === "production");

/** Open Graph locale per site language. */
export const ogLocales: Record<string, string> = {en: "en_GB", de: "de_DE"};

export const absoluteUrl = (path: string) => (path.startsWith("http") ? path : `${siteUrl}${path}`);

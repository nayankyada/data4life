import type {Locale} from "@/i18n/languages";

/**
 * First URL segment for product pages, per language:
 * /en/solutions/{product slug}, /de/loesungen/{product slug}.
 * No Next/server imports: the Studio uses this file too (validation, redirect action).
 */
export const productBasePath: Record<Locale, string> = {
  en: "solutions",
  de: "loesungen",
};

export const reservedFirstSegments = Object.values(productBasePath);

export const isLocale = (value: string | null | undefined): value is Locale =>
  Boolean(value && value in productBasePath);

export type PagePathInput = {
  language?: string | null;
  pageType?: string | null;
  slug?: string | null;
  productSlug?: string | null;
};

/**
 * The one place URLs are built: /en, /en/solutions/{product}, /en/{slug}.
 * Shared by the site (links, metadata), the proxy (redirect targets) and the Studio.
 */
export function buildPagePath({language, pageType, slug, productSlug}: PagePathInput) {
  if (!isLocale(language)) return null;
  switch (pageType) {
    case "home":
      return `/${language}`;
    case "product":
      return productSlug ? `/${language}/${productBasePath[language]}/${productSlug}` : null;
    default:
      return slug ? `/${language}/${slug}` : null;
  }
}

/** Lowercase, no trailing slash (except "/"): how redirect sources are compared. */
export const normalizePath = (path: string) =>
  (path.length > 1 ? path.replace(/\/+$/, "") : path).toLowerCase() || "/";

import {locales, type Locale} from "@/i18n/languages";
import {isDetailPageType} from "./pageTypes";

/** No Next/server imports: the Studio uses this file too (redirect action). */

export const isLocale = (value: string | null | undefined): value is Locale =>
  (locales as readonly string[]).includes(value ?? "");

export type PagePathInput = {
  _type?: string | null;
  language?: string | null;
  slug?: string | null;
  /** Slug of the listing page (Products / Jobs) a detail page lives under. */
  parentSlug?: string | null;
};

/**
 * The one place URLs are built, from slugs managed in Sanity:
 *   home                       → /en
 *   aboutPage, productsPage, … → /en/{slug}
 *   productDetail, jobDetail   → /en/{listing page slug}/{slug}
 * Shared by the site (links, metadata), the proxy (redirect targets) and the Studio.
 */
export function buildPagePath({_type, language, slug, parentSlug}: PagePathInput) {
  if (!isLocale(language)) return null;
  if (_type === "home") return `/${language}`;
  if (!slug) return null;
  if (isDetailPageType(_type)) return parentSlug ? `/${language}/${parentSlug}/${slug}` : null;
  return `/${language}/${slug}`;
}

/** Lowercase, no trailing slash (except "/"): how redirect sources are compared. */
export const normalizePath = (path: string) =>
  (path.length > 1 ? path.replace(/\/+$/, "") : path).toLowerCase() || "/";

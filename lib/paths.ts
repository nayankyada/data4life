import {locales, type Locale} from "@/i18n/languages";
import {detailParentType, isDetailPageType, type FixedPageType} from "./pageTypes";

/** No Next/server imports: the Studio uses this file too (previews, redirect action). */

export const isLocale = (value: string | null | undefined): value is Locale =>
  (locales as readonly string[]).includes(value ?? "");

type SegmentPageType = Exclude<FixedPageType, "home">;

/**
 * Fixed URL segment of About us, Products and Jobs per language (in code, not in Sanity).
 * The route folders under app/[locale]/(pages) use the English names; i18n/routing.ts
 * maps the German URLs onto them. Product and job pages add their slug from Sanity.
 */
export const pageSegments: Record<SegmentPageType, Record<Locale, string>> = {
  aboutPage: {en: "about", de: "unternehmen"},
  productsPage: {en: "solutions", de: "loesungen"},
  jobsPage: {en: "careers", de: "karriere"},
};

const isSegmentPageType = (type: string): type is SegmentPageType =>
  Object.hasOwn(pageSegments, type);

export type PagePathInput = {
  _type?: string | null;
  language?: string | null;
  /** Product and job pages only. */
  slug?: string | null;
};

/**
 * The one place URLs are built:
 *   home                          → /en
 *   aboutPage, productsPage, …    → /en/about, /de/unternehmen, …
 *   productDetail, jobDetail      → /en/solutions/{slug}, /de/karriere/{slug}, …
 * Shared by the site (links, metadata), the proxy (redirect targets) and the Studio.
 */
export function buildPagePath({_type, language, slug}: PagePathInput) {
  if (!isLocale(language) || !_type) return null;
  if (_type === "home") return `/${language}`;
  if (isSegmentPageType(_type)) return `/${language}/${pageSegments[_type][language]}`;
  if (isDetailPageType(_type) && slug) {
    return `/${language}/${pageSegments[detailParentType[_type]][language]}/${slug}`;
  }
  return null;
}

/** Lowercase, no trailing slash (except "/"): how redirect sources are compared. */
export const normalizePath = (path: string) =>
  (path.length > 1 ? path.replace(/\/+$/, "") : path).toLowerCase() || "/";

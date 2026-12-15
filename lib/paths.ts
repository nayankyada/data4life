import type {Locale} from "@/i18n/languages";

/**
 * First URL segment for product pages, per language:
 * /en/solutions/{product slug}, /de/loesungen/{product slug}.
 * Kept free of Next/server imports: the Studio uses it too (slug validation).
 */
export const productBasePath: Record<Locale, string> = {
  en: "solutions",
  de: "loesungen",
};

export const reservedFirstSegments = Object.values(productBasePath);

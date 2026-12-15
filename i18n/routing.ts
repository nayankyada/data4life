import {defineRouting} from "next-intl/routing";
import {pageSegments} from "@/lib/paths";
import {defaultLocale, locales, type Locale} from "./languages";

/** Localized URL of a route folder, e.g. /solutions/[slug] → {en: …, de: /loesungen/[slug]}. */
const localized = (type: keyof typeof pageSegments, suffix = "") =>
  Object.fromEntries(
    locales.map((locale) => [locale, `/${pageSegments[type][locale]}${suffix}`]),
  ) as Record<Locale, string>;

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every URL carries its language (/en/..., /de/...), matching the old data4life.care
  // structure and the brief's /en/solutions/nova-collect.
  localePrefix: "always",
  // Language comes from the URL only. Cookie / Accept-Language detection could otherwise
  // switch the language on a Sanity Live refresh without the URL changing.
  localeDetection: false,
  // Keys are the route folders (app/[locale]/(pages)/...), values the public URL per language.
  pathnames: {
    "/": "/",
    "/about": localized("aboutPage"),
    "/solutions": localized("productsPage"),
    "/solutions/[slug]": localized("productsPage", "/[slug]"),
    "/careers": localized("jobsPage"),
    "/careers/[slug]": localized("jobsPage", "/[slug]"),
  },
  // hreflang comes from the page metadata: product and job slugs can differ per language
  alternateLinks: false,
});

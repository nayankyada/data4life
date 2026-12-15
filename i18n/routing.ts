import {defineRouting} from "next-intl/routing";
import {defaultLocale, locales} from "./languages";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every URL carries its language (/en/..., /de/...), matching the old data4life.care
  // structure and the brief's /en/solutions/nova-collect.
  localePrefix: "always",
  // Language comes from the URL only. Cookie / Accept-Language detection could otherwise
  // switch the language on a Sanity Live refresh without the URL changing.
  localeDetection: false,
});

/**
 * Single source of truth for the site's languages.
 * Shared by next-intl (routing) and Sanity Studio (document-internationalization),
 * so it must stay free of server-only or Next-specific imports.
 */
export const supportedLanguages = [
  {id: "en", title: "English", isDefault: true},
  {id: "de", title: "Deutsch"},
] as const;

export type Locale = (typeof supportedLanguages)[number]["id"];

export const locales = supportedLanguages.map((language) => language.id) as Locale[];

export const defaultLocale: Locale =
  supportedLanguages.find((language) => "isDefault" in language && language.isDefault)?.id ??
  supportedLanguages[0].id;

import type {Metadata} from "next";
import {stegaClean} from "next-sanity";
import type {Seo} from "@/sanity.types";
import type {Settings} from "@/sanity/lib/settings";
import {urlForImage} from "@/sanity/lib/image";
import {defaultLocale} from "@/i18n/languages";
import {getPagePath, type PageRef} from "./links";
import {isIndexable, ogLocales, siteUrl} from "./site";

type PageWithSeo = PageRef & {
  seo: Seo | null;
  translations: (Translation | null)[] | null;
};

type Translation = PageRef & {hidden?: boolean | null};

type ImageSource = Parameters<typeof urlForImage>[0];
type ShareImage = {url: string; width: number; height: number; alt?: string};

/** Fallback icon when Site Settings has no favicon (placeholder, dummy). */
const fallbackFavicon = "/favicon.svg";

/** Share image: the page's own, else the default from Site Settings, else the logo. */
function shareImage(
  settings: Settings | null,
  pageImage?: Seo["seoImage"],
): ShareImage | undefined {
  const source = [pageImage, settings?.defaultSeoImage, settings?.logo].find(
    (image) => image?.asset,
  );
  if (!source) return undefined;
  const url = urlForImage(source as ImageSource)
    .width(1200)
    .height(630)
    .fit("fill")
    .bg("ffffff")
    .format("png")
    .url();
  const alt = stegaClean((source as {alt?: string | null}).alt) || undefined;
  return {url, width: 1200, height: 630, alt};
}

/** A square PNG of the favicon from Site Settings, at `size` pixels. */
export function faviconUrl(settings: Settings | null, size: number): string | undefined {
  if (!settings?.favicon?.asset) return undefined;
  return urlForImage(settings.favicon as ImageSource)
    .width(size)
    .height(size)
    .fit("fill")
    .format("png")
    .url();
}

const descriptionFallback = (settings: Settings | null) =>
  stegaClean(settings?.defaultSeoDescription) || stegaClean(settings?.about) || undefined;

/** Site-wide defaults (root layout): name, description, icons, share image. Pages override. */
export function buildSiteMetadata(settings: Settings | null, locale: string): Metadata {
  const name = stegaClean(settings?.organisationName) || "Data4Life";
  const image = shareImage(settings);
  const twitterHandle = stegaClean(settings?.twitterHandle) || undefined;

  return {
    metadataBase: new URL(siteUrl),
    applicationName: name,
    title: {template: `%s | ${name}`, default: name},
    description: descriptionFallback(settings),
    icons: {
      icon: faviconUrl(settings, 32)
        ? [
            {url: faviconUrl(settings, 32)!, sizes: "32x32", type: "image/png"},
            {url: faviconUrl(settings, 192)!, sizes: "192x192", type: "image/png"},
          ]
        : [{url: fallbackFavicon, type: "image/svg+xml"}],
      apple: faviconUrl(settings, 180) ?? undefined,
    },
    // Preview deployments, staging and local builds stay out of search engines
    robots: isIndexable ? undefined : {index: false, follow: false},
    openGraph: {
      siteName: name,
      locale: ogLocales[locale],
      type: "website",
      images: image ? [image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: twitterHandle,
      images: image ? [image] : undefined,
    },
  };
}

/**
 * Per page. Title and description fall back to the page title (product name) and the
 * defaults in Site Settings, so SEO follows a product rename. hreflang alternates come from
 * the page's translations (the language switch uses them too).
 */
export function buildPageMetadata(page: PageWithSeo, settings: Settings | null): Metadata {
  const seoTitle = stegaClean(page.seo?.seoTitle);
  const pageTitle = stegaClean(page.title) ?? "";
  const description = stegaClean(page.seo?.seoDescription) || descriptionFallback(settings);
  const path = getPagePath(page) ?? undefined;
  const language = stegaClean(page.language) ?? defaultLocale;

  const languages: Record<string, string> = {};
  // Versions hidden from search engines are not offered as alternatives
  for (const translation of page.translations ?? []) {
    if (translation?.hidden) continue;
    const translationPath = getPagePath(translation);
    const translationLanguage = stegaClean(translation?.language);
    if (translationLanguage && translationPath) languages[translationLanguage] = translationPath;
  }
  if (languages[defaultLocale]) languages["x-default"] = languages[defaultLocale];

  const image = shareImage(settings, page.seo?.seoImage);
  const isHome = stegaClean(page._type) === "home";
  const ogTitle = seoTitle || (isHome ? undefined : pageTitle);

  // A written SEO title is used as is. Otherwise "{page title} | {organisation}", and just
  // the organisation name on the homepage (the layout's title template does not reach it).
  const organisation = stegaClean(settings?.organisationName) || "Data4Life";
  const title = seoTitle ? {absolute: seoTitle} : isHome ? {absolute: organisation} : pageTitle;
  const hidden = stegaClean(page.seo?.noIndex) === true;

  return {
    title,
    description,
    alternates: {canonical: path, languages},
    ...(hidden ? {robots: {index: false, follow: true}} : {}),
    openGraph: {
      title: ogTitle,
      description,
      url: path,
      locale: ogLocales[language],
      alternateLocale: Object.keys(languages)
        .filter((code) => code !== language && ogLocales[code])
        .map((code) => ogLocales[code]),
      images: image ? [image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: stegaClean(settings?.twitterHandle) || undefined,
      title: ogTitle ?? organisation,
      description,
      images: image ? [image] : undefined,
    },
  };
}

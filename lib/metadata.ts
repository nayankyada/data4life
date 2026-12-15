import type {Metadata} from "next";
import {stegaClean} from "next-sanity";
import type {Seo} from "@/sanity.types";
import type {Settings} from "@/sanity/lib/settings";
import {urlForImage} from "@/sanity/lib/image";
import {defaultLocale} from "@/i18n/languages";
import {getPagePath, getPageTitle, type PageRef} from "./links";

type PageWithSeo = PageRef & {
  seo: Seo | null;
  translations: (PageRef | null)[] | null;
};

type ImageSource = Parameters<typeof urlForImage>[0];

/** Share image: the page's own, else the default from Site Settings, else the logo. */
function shareImage(settings: Settings | null, pageImage?: Seo["seoImage"]) {
  const source = [pageImage, settings?.defaultSeoImage, settings?.logo].find(
    (image) => image?.asset,
  );
  if (!source) return undefined;
  return urlForImage(source as ImageSource)
    .width(1200)
    .height(630)
    .fit("fill")
    .bg("ffffff")
    .format("png")
    .url();
}

/** Site-wide defaults (root layout): organisation name, "About" line, logo. */
export function buildSiteMetadata(settings: Settings | null, locale: string): Metadata {
  const name = stegaClean(settings?.organisationName) || "Data4Life";
  const image = shareImage(settings);
  const icon = settings?.logo?.asset ? urlForImage(settings.logo as ImageSource).url() : undefined;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3000"),
    applicationName: name,
    title: {template: `%s | ${name}`, default: name},
    description: stegaClean(settings?.about) ?? undefined,
    icons: icon ? {icon} : undefined,
    openGraph: {
      siteName: name,
      locale,
      type: "website",
      images: image ? [image] : undefined,
    },
  };
}

/**
 * Per page. Title and description fall back to the page title / product name and the
 * "About" line, so SEO follows a product rename. hreflang alternates come from the
 * page's translations (the language switch uses them too).
 */
export function buildPageMetadata(page: PageWithSeo, settings: Settings | null): Metadata {
  const seoTitle = stegaClean(page.seo?.seoTitle);
  const pageTitle = stegaClean(getPageTitle(page));
  const description =
    stegaClean(page.seo?.seoDescription) || stegaClean(settings?.about) || undefined;
  const path = getPagePath(page) ?? undefined;

  const languages: Record<string, string> = {};
  for (const translation of page.translations ?? []) {
    const translationPath = getPagePath(translation);
    const language = stegaClean(translation?.language);
    if (language && translationPath) languages[language] = translationPath;
  }
  if (languages[defaultLocale]) languages["x-default"] = languages[defaultLocale];

  const image = shareImage(settings, page.seo?.seoImage);
  const ogTitle = seoTitle || (stegaClean(page.pageType) === "home" ? undefined : pageTitle);

  // A written SEO title is used as is. Otherwise "{page title} | {organisation}", and just
  // the organisation name on the homepage (the layout's title template does not reach it).
  const organisation = stegaClean(settings?.organisationName) || "Data4Life";
  const isHome = stegaClean(page.pageType) === "home";
  const title = seoTitle ? {absolute: seoTitle} : isHome ? {absolute: organisation} : pageTitle;

  return {
    title,
    description,
    alternates: {canonical: path, languages},
    openGraph: {title: ogTitle, description, url: path, images: image ? [image] : undefined},
  };
}

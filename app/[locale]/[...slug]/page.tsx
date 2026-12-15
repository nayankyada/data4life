import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {hasLocale} from "next-intl";
import {setRequestLocale} from "next-intl/server";
import type {ProductPageQueryResult, StandardPageQueryResult} from "@/sanity.types";
import {productPageQuery, standardPageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {routing} from "@/i18n/routing";
import {productBasePath} from "@/lib/paths";
import {buildPageMetadata} from "@/lib/metadata";
import {getSettings} from "@/sanity/lib/settings";
import {PageView} from "@/components/page/pageView";

/**
 * /{locale}/{slug}                → standard page
 * /{locale}/solutions/{product}   → product page (/de/loesungen/{product} in German)
 */
async function loadPage(locale: string, slug: string[], stega?: boolean) {
  if (!hasLocale(routing.locales, locale)) return null;

  if (slug.length === 1) {
    return fetchContent<StandardPageQueryResult>({
      query: standardPageQuery,
      params: {language: locale, slug: slug[0]},
      stega,
    });
  }
  if (slug.length === 2 && slug[0] === productBasePath[locale]) {
    return fetchContent<ProductPageQueryResult>({
      query: productPageQuery,
      params: {language: locale, slug: slug[1]},
      stega,
    });
  }
  return null;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[...slug]">): Promise<Metadata> {
  const {locale, slug} = await params;
  const [page, settings] = await Promise.all([
    loadPage(locale, slug, false),
    getSettings(locale, false),
  ]);
  return page ? buildPageMetadata(page, settings) : {};
}

export default async function Page({params}: PageProps<"/[locale]/[...slug]">) {
  const {locale, slug} = await params;
  setRequestLocale(locale);

  const page = await loadPage(locale, slug);
  if (!page) notFound();

  return <PageView page={page} />;
}

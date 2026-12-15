import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {hasLocale} from "next-intl";
import {setRequestLocale} from "next-intl/server";
import {stegaClean} from "next-sanity";
import type {DetailPageQueryResult, TopLevelPageQueryResult} from "@/sanity.types";
import {detailPageQuery, topLevelPageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {routing} from "@/i18n/routing";
import {buildPageMetadata} from "@/lib/metadata";
import {getSettings} from "@/sanity/lib/settings";
import {PageView} from "@/components/page/pageView";
import {JobView} from "@/components/page/jobView";

/**
 * Every slug comes from Sanity:
 * /{locale}/{slug}           → About us, Products or Jobs page
 * /{locale}/{parent}/{slug}  → product or job page, under the Products / Jobs page's slug
 */
async function loadPage(locale: string, slug: string[], stega?: boolean) {
  if (!hasLocale(routing.locales, locale)) return null;

  if (slug.length === 1) {
    return fetchContent<TopLevelPageQueryResult>({
      query: topLevelPageQuery,
      params: {language: locale, slug: slug[0]},
      stega,
    });
  }
  if (slug.length === 2) {
    return fetchContent<DetailPageQueryResult>({
      query: detailPageQuery,
      params: {language: locale, parent: slug[0], slug: slug[1]},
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

  if (stegaClean(page._type) === "jobDetail" && "location" in page) return <JobView job={page} />;
  return <PageView page={page} />;
}

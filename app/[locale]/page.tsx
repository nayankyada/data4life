import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {HomePageQueryResult} from "@/sanity.types";
import {homePageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {buildPageMetadata} from "@/lib/metadata";
import {getSettings} from "@/sanity/lib/settings";
import {PageView} from "@/components/page/pageView";

const loadHomePage = (locale: string, stega?: boolean) =>
  fetchContent<HomePageQueryResult>({query: homePageQuery, params: {language: locale}, stega});

export async function generateMetadata({params}: PageProps<"/[locale]">): Promise<Metadata> {
  const {locale} = await params;
  const [page, settings] = await Promise.all([
    loadHomePage(locale, false),
    getSettings(locale, false),
  ]);
  return page ? buildPageMetadata(page, settings) : {};
}

export default async function HomePage({params}: PageProps<"/[locale]">) {
  const {locale} = await params;
  setRequestLocale(locale);

  const page = await loadHomePage(locale);
  if (!page) notFound();

  return <PageView page={page} />;
}

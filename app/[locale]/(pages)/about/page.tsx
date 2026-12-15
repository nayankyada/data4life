import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {AboutPageQueryResult} from "@/sanity.types";
import {aboutPageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {PageView} from "@/components/page/pageView";

/**
 * About us: /en/about, /de/unternehmen (URL segments fixed in lib/paths.ts).
 */
const load = (locale: string, stega?: boolean) =>
  fetchContent<AboutPageQueryResult>({query: aboutPageQuery, params: {language: locale}, stega});

export async function generateMetadata({params}: PageProps<"/[locale]/about">) {
  const {locale} = await params;
  return pageMetadata(await load(locale, false), locale);
}

export default async function AboutPage({params}: PageProps<"/[locale]/about">) {
  const {locale} = await params;
  setRequestLocale(locale);

  const page = await load(locale);
  if (!page) notFound();
  return <PageView page={page} />;
}

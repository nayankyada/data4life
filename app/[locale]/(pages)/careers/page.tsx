import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {JobsPageQueryResult} from "@/sanity.types";
import {jobsPageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {PageView} from "@/components/page/pageView";

/**
 * Jobs: /en/careers, /de/karriere (URL segments fixed in lib/paths.ts).
 */
const load = (locale: string, stega?: boolean) =>
  fetchContent<JobsPageQueryResult>({query: jobsPageQuery, params: {language: locale}, stega});

export async function generateMetadata({params}: PageProps<"/[locale]/careers">) {
  const {locale} = await params;
  return pageMetadata(await load(locale, false), locale);
}

export default async function JobsPage({params}: PageProps<"/[locale]/careers">) {
  const {locale} = await params;
  setRequestLocale(locale);

  const page = await load(locale);
  if (!page) notFound();
  return <PageView page={page} />;
}

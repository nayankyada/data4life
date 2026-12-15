import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {JobDetailQueryResult, JobSlugsQueryResult} from "@/sanity.types";
import {jobDetailQuery, jobSlugsQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {sanityFetch} from "@/sanity/lib/live";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {JobView} from "@/components/page/jobView";
import {JsonLd} from "@/components/common/jsonLd";
import {getSettings} from "@/sanity/lib/settings";
import {jobStructuredData} from "@/lib/structuredData";

/**
 * Job details: /en/careers/{slug}, /de/karriere/{slug}. The slug comes from Sanity.
 */
const load = (locale: string, slug: string, stega?: boolean) =>
  fetchContent<JobDetailQueryResult>({
    query: jobDetailQuery,
    params: {language: locale, slug},
    stega,
  });

/**
 * Pre-built at deploy for every published slug in this language. Pages published later
 * render on their first visit and are cached from then on.
 */
export async function generateStaticParams({params}: {params: {locale: string}}) {
  const {data} = await sanityFetch<JobSlugsQueryResult>({
    query: jobSlugsQuery,
    params: {language: params.locale},
    perspective: "published",
    stega: false,
  });
  return (data ?? []).map((slug) => ({slug}));
}

export async function generateMetadata({params}: PageProps<"/[locale]/careers/[slug]">) {
  const {locale, slug} = await params;
  return pageMetadata(await load(locale, slug, false), locale);
}

export default async function JobDetailPage({params}: PageProps<"/[locale]/careers/[slug]">) {
  const {locale, slug} = await params;
  setRequestLocale(locale);

  const [job, settings] = await Promise.all([load(locale, slug), getSettings(locale, false)]);
  if (!job) notFound();
  return (
    <>
      <JsonLd data={jobStructuredData(job, settings)} />
      <JobView job={job} />
    </>
  );
}

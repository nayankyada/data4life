import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {HomePageQueryResult} from "@/sanity.types";
import {homePageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {PageView} from "@/components/page/pageView";
import {JsonLd} from "@/components/common/jsonLd";
import {getSettings} from "@/sanity/lib/settings";
import {homeStructuredData} from "@/lib/structuredData";

/** Home: /{locale} */
const load = (locale: string, stega?: boolean) =>
  fetchContent<HomePageQueryResult>({query: homePageQuery, params: {language: locale}, stega});

export async function generateMetadata({params}: PageProps<"/[locale]">) {
  const {locale} = await params;
  return pageMetadata(await load(locale, false), locale);
}

export default async function HomePage({params}: PageProps<"/[locale]">) {
  const {locale} = await params;
  setRequestLocale(locale);

  const [page, settings] = await Promise.all([load(locale), getSettings(locale, false)]);
  if (!page) notFound();
  return (
    <>
      <JsonLd data={homeStructuredData(settings, locale)} />
      <PageView page={page} />
    </>
  );
}

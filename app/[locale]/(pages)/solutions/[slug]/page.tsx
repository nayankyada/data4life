import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {ProductDetailQueryResult, ProductSlugsQueryResult} from "@/sanity.types";
import {productDetailQuery, productSlugsQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {sanityFetch} from "@/sanity/lib/live";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {PageView} from "@/components/page/pageView";
import {JsonLd} from "@/components/common/jsonLd";
import {getSettings} from "@/sanity/lib/settings";
import {productStructuredData} from "@/lib/structuredData";

/**
 * Product details: /en/solutions/{slug}, /de/loesungen/{slug}. The slug comes from Sanity.
 */
const load = (locale: string, slug: string, stega?: boolean) =>
  fetchContent<ProductDetailQueryResult>({
    query: productDetailQuery,
    params: {language: locale, slug},
    stega,
  });

/**
 * Pre-built at deploy for every published slug in this language. Pages published later
 * render on their first visit and are cached from then on.
 */
export async function generateStaticParams({params}: {params: {locale: string}}) {
  const {data} = await sanityFetch<ProductSlugsQueryResult>({
    query: productSlugsQuery,
    params: {language: params.locale},
    perspective: "published",
    stega: false,
  });
  return (data ?? []).map((slug) => ({slug}));
}

export async function generateMetadata({params}: PageProps<"/[locale]/solutions/[slug]">) {
  const {locale, slug} = await params;
  return pageMetadata(await load(locale, slug, false), locale);
}

export default async function ProductDetailPage({params}: PageProps<"/[locale]/solutions/[slug]">) {
  const {locale, slug} = await params;
  setRequestLocale(locale);

  const [page, settings] = await Promise.all([load(locale, slug), getSettings(locale, false)]);
  if (!page) notFound();
  return (
    <>
      <JsonLd data={productStructuredData(page, settings)} />
      <PageView page={page} />
    </>
  );
}

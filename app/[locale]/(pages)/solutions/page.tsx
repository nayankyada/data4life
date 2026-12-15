import {notFound} from "next/navigation";
import {setRequestLocale} from "next-intl/server";
import type {ProductsPageQueryResult} from "@/sanity.types";
import {productsPageQuery} from "@/sanity/lib/query";
import {fetchContent} from "@/sanity/lib/fetch";
import {pageMetadata} from "@/sanity/lib/pageMetadata";
import {PageView} from "@/components/page/pageView";

/**
 * Products: /en/solutions, /de/loesungen (URL segments fixed in lib/paths.ts).
 */
const load = (locale: string, stega?: boolean) =>
  fetchContent<ProductsPageQueryResult>({
    query: productsPageQuery,
    params: {language: locale},
    stega,
  });

export async function generateMetadata({params}: PageProps<"/[locale]/solutions">) {
  const {locale} = await params;
  return pageMetadata(await load(locale, false), locale);
}

export default async function ProductsPage({params}: PageProps<"/[locale]/solutions">) {
  const {locale} = await params;
  setRequestLocale(locale);

  const page = await load(locale);
  if (!page) notFound();
  return <PageView page={page} />;
}

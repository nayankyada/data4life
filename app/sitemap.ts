import type {MetadataRoute} from "next";
import {stegaClean} from "next-sanity";
import type {SitemapQueryResult} from "@/sanity.types";
import {sanityFetch} from "@/sanity/lib/live";
import {sitemapQuery} from "@/sanity/lib/query";
import {getPagePath} from "@/lib/links";
import {pageTypes} from "@/lib/pageTypes";
import {absoluteUrl} from "@/lib/site";

/**
 * Every published page in every language, with its translations as hreflang alternates,
 * so search engines connect /en/about and /de/unternehmen. Pages hidden from search engines
 * are left out, also as alternates. Refreshed like the pages (60 s cache on Sanity fetches).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {data: pages} = await sanityFetch<SitemapQueryResult>({
    query: sitemapQuery,
    params: {types: pageTypes},
    perspective: "published",
    stega: false,
  });

  return (pages ?? []).flatMap((page) => {
    const path = getPagePath(page);
    if (!path) return [];
    const languages: Record<string, string> = {};
    for (const translation of page.translations ?? []) {
      if (translation?.hidden) continue;
      const translationPath = getPagePath(translation);
      const language = stegaClean(translation?.language);
      if (language && translationPath) languages[language] = absoluteUrl(translationPath);
    }
    return [
      {
        url: absoluteUrl(path),
        lastModified: page._updatedAt,
        alternates: {languages},
      },
    ];
  });
}

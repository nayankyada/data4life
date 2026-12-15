import "server-only";
import {stegaClean} from "next-sanity";
import type {ProductTokensQueryResult} from "@/sanity.types";
import {resolveTokensDeep} from "@/lib/tokens";
import {sanityFetch} from "./live";
import {productTokensQuery} from "./query";

type FetchArgs = {
  query: string;
  params?: Record<string, unknown>;
  /** Set to false for metadata (no click-to-edit markers in <title> etc.) */
  stega?: boolean;
};

/**
 * sanityFetch + product name replacement: every "{product:key}" in any string of the
 * result becomes that product's current name in `params.language`. Both fetches are live,
 * so renaming a product updates every page that mentions it.
 */
export async function fetchContent<T>({query, params = {}, stega}: FetchArgs): Promise<T> {
  const stegaOption = stega === undefined ? {} : {stega};
  const [{data}, {data: products}] = await Promise.all([
    sanityFetch<T>({query, params, ...stegaOption}),
    sanityFetch<ProductTokensQueryResult>({
      query: productTokensQuery,
      params: {language: params.language ?? null},
      stega: false,
    }),
  ]);

  const names = new Map(
    (products ?? []).map((product) => [stegaClean(product.tokenKey), stegaClean(product.name)]),
  );
  return resolveTokensDeep(data, names as Map<string, string>);
}

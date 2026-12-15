import {createClient} from "next-sanity";
import {apiVersion, dataset, projectId} from "@/sanity/env";
import {redirectsQuery} from "@/sanity/lib/query";
import type {RedirectsQueryResult} from "@/sanity.types";
import {buildPagePath, normalizePath} from "./paths";

/**
 * Redirects managed in the Studio, served by proxy.ts.
 * Kept in memory for a short time (2 s in dev, 30 s in production) so most requests skip
 * the Sanity API.
 * Production: replace the TTL with a Sanity webhook that clears this cache
 * (or pushes the map to Vercel Edge Config).
 */
type RedirectTarget = {destination: string; status: 301 | 302};

const CACHE_TTL_MS = process.env.NODE_ENV === "production" ? 30_000 : 2_000;

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Live API, not the CDN: the CDN can lag ~1 min behind, so a redirect created on publish
  // would not work right away. The in-memory cache above keeps the request count low.
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_STUDIO_TOKEN,
});

let cache: {expires: number; map: Map<string, RedirectTarget>} | null = null;

function toMap(redirects: RedirectsQueryResult) {
  const map = new Map<string, RedirectTarget>();
  for (const redirect of redirects) {
    if (!redirect.source) continue;
    const destination =
      redirect.destinationType === "external"
        ? redirect.externalUrl
        : redirect.page
          ? buildPagePath(redirect.page)
          : null;
    // Skip broken targets and redirects that would point at themselves
    // (e.g. a page renamed back to its old slug).
    if (!destination || normalizePath(destination) === normalizePath(redirect.source)) continue;
    map.set(normalizePath(redirect.source), {
      destination,
      status: redirect.statusCode === "302" ? 302 : 301,
    });
  }
  return map;
}

async function getRedirectMap() {
  if (cache && cache.expires > Date.now()) return cache.map;
  try {
    const redirects = await client.fetch<RedirectsQueryResult>(redirectsQuery);
    cache = {expires: Date.now() + CACHE_TTL_MS, map: toMap(redirects)};
  } catch (error) {
    // Never take the site down because redirects can't be loaded: keep the last map.
    console.error("[redirects] could not load redirects from Sanity", error);
    cache = {expires: Date.now() + CACHE_TTL_MS, map: cache?.map ?? new Map()};
  }
  return cache.map;
}

export async function findRedirect(pathname: string) {
  const map = await getRedirectMap();
  return map.get(normalizePath(pathname)) ?? null;
}

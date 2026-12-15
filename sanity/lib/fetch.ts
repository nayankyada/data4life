import "server-only";
import {sanityFetch} from "./live";

type FetchArgs = {
  query: string;
  params?: Record<string, unknown>;
  /** Set to false for metadata (no click-to-edit markers in <title> etc.) */
  stega?: boolean;
};

/** sanityFetch (live: published changes show up without a redeploy), returning only the data. */
export async function fetchContent<T>({query, params = {}, stega}: FetchArgs): Promise<T> {
  const {data} = await sanityFetch<T>({query, params, ...(stega === undefined ? {} : {stega})});
  return data;
}

/* eslint-disable */
import {defineLive} from "next-sanity/live";
import {client} from "./client";
import {token} from "./token";

type SanityFetchArgs = {
  query: string;
  [key: string]: any;
};

type DefineLiveOptions = {
  client: any;
  serverToken: string;
  browserToken: string | false;
  fetchOptions?: {revalidate?: number | false};
};

type DefineLiveReturn = {
  sanityFetch: <T>(args: SanityFetchArgs) => Promise<{data: T}>;
  SanityLive: any;
};

const defineLiveTyped = (options: DefineLiveOptions): DefineLiveReturn => {
  return defineLive(options) as DefineLiveReturn;
};

export const {sanityFetch, SanityLive} = defineLiveTyped({
  client,
  serverToken: token!,
  // Sent to the browser in draft mode, so it must be read-only (a Viewer token), never
  // SANITY_STUDIO_TOKEN (which can write). Without it, the Presentation tool still updates
  // drafts by refreshing the page.
  browserToken: process.env.SANITY_VIEWER_TOKEN || false,
  // Fallback: <SanityLive /> revalidates instantly while a visitor has the site open;
  // without any visitor (e.g. a crawler right after a rename) cached results expire after 60 s.
  fetchOptions: {revalidate: 60},
});

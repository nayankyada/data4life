import "server-only";
import type {Metadata} from "next";
import {buildPageMetadata} from "@/lib/metadata";
import {getSettings} from "./settings";

type PageForMetadata = Parameters<typeof buildPageMetadata>[0];

/** generateMetadata for any page type: SEO fields with fallbacks to Site Settings. */
export async function pageMetadata(
  page: PageForMetadata | null,
  locale: string,
): Promise<Metadata> {
  if (!page) return {};
  return buildPageMetadata(page, await getSettings(locale, false));
}

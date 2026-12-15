import type {MetadataRoute} from "next";
import {isIndexable, siteUrl} from "@/lib/site";

/** Live site: everything but the Studio and API. Preview, staging and local: nothing. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return {rules: {userAgent: "*", disallow: "/"}};
  return {
    rules: {userAgent: "*", allow: "/", disallow: ["/studio", "/api"]},
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

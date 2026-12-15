import type {MetadataRoute} from "next";
import {stegaClean} from "next-sanity";
import {defaultLocale} from "@/i18n/languages";
import {getSettings} from "@/sanity/lib/settings";
import {faviconUrl} from "@/lib/metadata";

/** Web app manifest: name, colour and icons from Site Settings (home screen, Android). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSettings(defaultLocale, false);
  const name = stegaClean(settings?.organisationName) || "Data4Life";
  const color = stegaClean(settings?.primaryColor) || "#1F4E8C";
  const icons: MetadataRoute.Manifest["icons"] = faviconUrl(settings, 192)
    ? [
        {src: faviconUrl(settings, 192)!, sizes: "192x192", type: "image/png"},
        {src: faviconUrl(settings, 512)!, sizes: "512x512", type: "image/png"},
      ]
    : [{src: "/favicon.svg", sizes: "any", type: "image/svg+xml"}];

  return {
    name,
    short_name: name,
    description: stegaClean(settings?.about) ?? undefined,
    start_url: `/${defaultLocale}`,
    display: "browser",
    background_color: "#FFFFFF",
    theme_color: color,
    icons,
  };
}

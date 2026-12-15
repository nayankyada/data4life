import {stegaClean} from "next-sanity";
import {buildPagePath} from "./paths";

/** The fields every page reference carries (see `pageRef` in sanity/lib/query.ts). */
export type PageRef = {
  _id: string;
  _type: string;
  language: string | null;
  /** Product pages: the product name. */
  title: string | null;
  slug: string | null;
  /** Detail pages: slug of their listing page (Products / Jobs) in the same language. */
  parentSlug: string | null;
};

export type LinkData = {
  linkType: string | null;
  label: string | null;
  url: string | null;
  openInNewTab: boolean | null;
  page: PageRef | null;
};

/** URL of a page: /en, /en/{slug} or /en/{listing slug}/{slug}. */
export function getPagePath(page: PageRef | null | undefined): string | null {
  if (!page) return null;
  return buildPagePath({
    _type: stegaClean(page._type),
    language: stegaClean(page.language),
    slug: stegaClean(page.slug),
    parentSlug: stegaClean(page.parentSlug),
  });
}

/** href + label for a link field. Page links without a label use the page's title. */
export function resolveLink(link: LinkData | null | undefined) {
  if (!link) return null;

  if (stegaClean(link.linkType) === "external") {
    const href = stegaClean(link.url);
    return href ? {href, label: link.label || href, newTab: Boolean(link.openInNewTab)} : null;
  }

  const href = getPagePath(link.page);
  if (!href || !link.page) return null;
  return {
    href,
    label: link.label || link.page.title || "",
    newTab: Boolean(link.openInNewTab),
  };
}

export type NavItemData = {
  _key: string | null;
  page: (PageRef & {translations: (PageRef | null)[] | null}) | null;
};

/**
 * Navigation items point at a page in any language: show its version in `locale`.
 * Items with no page in this language are skipped.
 */
export function resolveNavItem(item: NavItemData, locale: string) {
  const versions = [item.page, ...(item.page?.translations ?? [])];
  const page = versions.find((version) => stegaClean(version?.language) === locale);
  const href = getPagePath(page);
  if (!page || !href) return null;
  return {key: item._key ?? page._id, href, label: page.title ?? ""};
}

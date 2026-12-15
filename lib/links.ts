import {stegaClean} from "next-sanity";
import {buildPagePath} from "./paths";

/** The fields every page reference carries (see `pageRef` in sanity/lib/query.ts). */
export type PageRef = {
  language: string | null;
  pageType: string | null;
  title?: string | null;
  slug: string | null;
  productName?: string | null;
  productSlug: string | null;
};

export type LinkData = {
  linkType: string | null;
  label: string | null;
  url: string | null;
  openInNewTab: boolean | null;
  page: PageRef | null;
};

/** URL of a page, from its type: /en, /en/solutions/{product}, /en/{slug}. */
export function getPagePath(page: PageRef | null | undefined): string | null {
  if (!page) return null;
  return buildPagePath({
    language: stegaClean(page.language),
    pageType: stegaClean(page.pageType),
    slug: stegaClean(page.slug),
    productSlug: stegaClean(page.productSlug),
  });
}

/** Product pages are titled by their product, so a rename changes them too. */
export function getPageTitle(page: Pick<PageRef, "pageType" | "title" | "productName">): string {
  const title = stegaClean(page.pageType) === "product" ? page.productName : page.title;
  return title ?? "";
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
    label: link.label || getPageTitle(link.page),
    newTab: Boolean(link.openInNewTab),
  };
}

export type NavItemData = {
  _key: string;
  page: PageRef | null;
  translation: PageRef | null;
};

/**
 * Navigation items point at a page in any language: use it if it is in `locale`,
 * otherwise its translation. Items with no page in this language are skipped.
 */
export function resolveNavItem(item: NavItemData, locale: string) {
  const page = stegaClean(item.page?.language) === locale ? item.page : item.translation;
  const href = getPagePath(page);
  if (!page || !href) return null;
  return {key: item._key, href, label: getPageTitle(page)};
}

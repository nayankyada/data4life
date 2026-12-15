/**
 * The page document types. No Next/Sanity imports: the site, the proxy and the Studio all use it.
 * All of them are translated with @sanity/document-internationalization (one document per
 * language, linked by translation.metadata).
 *
 * Fixed pages exist once per language (enforced by validation). Detail pages are created freely
 * and live under their listing page's slug, e.g. /en/{productsPage slug}/{productDetail slug}.
 */
export const fixedPageTypes = ["home", "aboutPage", "productsPage", "jobsPage"] as const;
export const detailPageTypes = ["productDetail", "jobDetail"] as const;
export const pageTypes = [...fixedPageTypes, ...detailPageTypes];

export type FixedPageType = (typeof fixedPageTypes)[number];
export type DetailPageType = (typeof detailPageTypes)[number];
export type PageType = FixedPageType | DetailPageType;

/** Fixed pages whose slug is the first URL segment: unique among each other per language. */
export const topLevelPageTypes = ["aboutPage", "productsPage", "jobsPage"] as const;

/** The listing page whose slug comes before a detail page's slug. */
export const detailParentType = {
  productDetail: "productsPage",
  jobDetail: "jobsPage",
} as const satisfies Record<DetailPageType, FixedPageType>;

export const pageTypeTitles: Record<PageType, string> = {
  home: "Home",
  aboutPage: "About us",
  productsPage: "Products",
  jobsPage: "Jobs",
  productDetail: "Product details",
  jobDetail: "Job details",
};

export const isFixedPageType = (type: string | null | undefined): type is FixedPageType =>
  (fixedPageTypes as readonly string[]).includes(type ?? "");

export const isDetailPageType = (type: string | null | undefined): type is DetailPageType =>
  (detailPageTypes as readonly string[]).includes(type ?? "");

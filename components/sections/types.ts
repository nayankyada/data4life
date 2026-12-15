import type {
  AboutPageQueryResult,
  HomePageQueryResult,
  JobDetailQueryResult,
  JobsPageQueryResult,
  ProductDetailQueryResult,
  ProductsPageQueryResult,
} from "@/sanity.types";

export type PageData = NonNullable<
  | HomePageQueryResult
  | AboutPageQueryResult
  | ProductsPageQueryResult
  | JobsPageQueryResult
  | ProductDetailQueryResult
>;

export type JobPageData = NonNullable<JobDetailQueryResult>;

export type SectionData = NonNullable<PageData["sections"]>[number];

export type SectionOf<T extends SectionData["_type"]> = Extract<SectionData, {_type: T}>;

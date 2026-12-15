import type {
  HomePageQueryResult,
  ProductPageQueryResult,
  StandardPageQueryResult,
} from "@/sanity.types";

export type PageData = NonNullable<
  HomePageQueryResult | StandardPageQueryResult | ProductPageQueryResult
>;

export type SectionData = NonNullable<PageData["sections"]>[number];

export type SectionOf<T extends SectionData["_type"]> = Extract<SectionData, {_type: T}>;

import type {
  DetailPageQueryResult,
  HomePageQueryResult,
  TopLevelPageQueryResult,
} from "@/sanity.types";

export type PageData = NonNullable<
  HomePageQueryResult | TopLevelPageQueryResult | DetailPageQueryResult
>;

export type JobPageData = Extract<PageData, {_type: "jobDetail"}>;

export type SectionData = NonNullable<PageData["sections"]>[number];

export type SectionOf<T extends SectionData["_type"]> = Extract<SectionData, {_type: T}>;

import "server-only";
import {cache} from "react";
import type {SettingsQueryResult} from "@/sanity.types";
import {fetchContent} from "./fetch";
import {settingsQuery} from "./query";

export type Settings = NonNullable<SettingsQueryResult>;

/** Site Settings for one language. Cached per request: layout, pages and metadata share it. */
export const getSettings = cache((locale: string, stega?: boolean) =>
  fetchContent<SettingsQueryResult>({query: settingsQuery, params: {language: locale}, stega}),
);

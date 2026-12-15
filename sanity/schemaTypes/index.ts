import {documents, multiTypes as multiTypesArray, singletons} from "./documents";
import {objects} from "./objects";

export const schemaTypes = [...documents, ...objects];

export const schemaNames = [...documents, ...objects].map((doc) => doc.name);

export type SchemaType = (typeof schemaNames)[number];

export const singletonType = singletons.map((doc) => doc.name);

export type SingletonType = (typeof singletonType)[number];

export const multiTypes = multiTypesArray.map((doc: {name: string}) => doc.name);

export type MultiType = (typeof multiTypes)[number];

/**
 * Document types that get one document per language (via @sanity/document-internationalization).
 * Each must include `languageField`. Everything else (product, site settings, redirects)
 * is stored once and shared by all languages, so it only has to be changed in one place.
 * The types themselves are added in step 2.
 */
export const translatableTypes: string[] = ["page", "job"];

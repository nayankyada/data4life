import {documents, multiTypes as multiTypesArray, singletons} from "./documents";
import {objects} from "./objects";
import {pageTypes} from "../../lib/pageTypes";

export const schemaTypes = [...documents, ...objects];

export const schemaNames = [...documents, ...objects].map((doc) => doc.name);

export type SchemaType = (typeof schemaNames)[number];

export const singletonType = singletons.map((doc) => doc.name);

export type SingletonType = (typeof singletonType)[number];

export const multiTypes = multiTypesArray.map((doc: {name: string}) => doc.name);

export type MultiType = (typeof multiTypes)[number];

/**
 * Document types translated with @sanity/document-internationalization: one document per
 * language, linked by translation.metadata. Site Settings and redirects are stored once
 * and shared by all languages.
 */
export const translatableTypes: string[] = [...pageTypes];

import {defineField} from "sanity";

/**
 * Required on every document type listed in `translatableTypes`.
 * Set by @sanity/document-internationalization when a translation is created.
 */
export const languageField = defineField({
  name: "language",
  type: "string",
  readOnly: true,
  hidden: true,
});

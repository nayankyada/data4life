import {Briefcase, House, Info, Package} from "lucide-react";
import {defineType, type DocumentRule} from "sanity";
import {languageField} from "../fields/language";
import {
  languageSubtitle,
  onePerLanguage,
  pageGroups,
  sectionsField,
  seoField,
  titleField,
} from "../fields/page";
import {buildPagePath} from "../../../lib/paths";
import type {FixedPageType} from "../../../lib/pageTypes";

/**
 * Pages that exist once per language, at a URL fixed in code (lib/paths.ts):
 * /en, /en/about, /en/solutions, /en/careers and their German versions.
 * Translations are created from the document's Translations menu; a second document in
 * the same language fails validation.
 */

const documentValidation = (label: string) => (rule: DocumentRule) =>
  rule.custom(onePerLanguage(label));

/** "EN · /en/about": shows editors the page's URL. */
const preview = (type: FixedPageType) => ({
  select: {title: "title", language: "language"},
  prepare: ({title, language}: {title?: string; language?: string}) => ({
    title: title || "Untitled",
    subtitle: languageSubtitle(language, buildPagePath({_type: type, language}) ?? undefined),
  }),
});

export const home = defineType({
  name: "home",
  title: "Home",
  type: "document",
  icon: House,
  groups: pageGroups,
  fields: [
    languageField,
    titleField(
      'Used when a link points to the homepage, e.g. "Home". The browser tab shows the organisation name.',
    ),
    sectionsField(),
    seoField,
  ],
  validation: documentValidation("home"),
  preview: preview("home"),
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About us",
  type: "document",
  icon: Info,
  groups: pageGroups,
  fields: [languageField, titleField(), sectionsField(), seoField],
  validation: documentValidation("About us"),
  preview: preview("aboutPage"),
});

export const productsPage = defineType({
  name: "productsPage",
  title: "Products",
  type: "document",
  icon: Package,
  groups: pageGroups,
  fields: [
    languageField,
    titleField(),
    sectionsField(
      'Add a "Product cards" section and leave it empty to list all products automatically.',
    ),
    seoField,
  ],
  validation: documentValidation("Products"),
  preview: preview("productsPage"),
});

export const jobsPage = defineType({
  name: "jobsPage",
  title: "Jobs",
  type: "document",
  icon: Briefcase,
  groups: pageGroups,
  fields: [
    languageField,
    titleField(),
    sectionsField('Add a "Job list" section to list all open jobs automatically.'),
    seoField,
  ],
  validation: documentValidation("Jobs"),
  preview: preview("jobsPage"),
});

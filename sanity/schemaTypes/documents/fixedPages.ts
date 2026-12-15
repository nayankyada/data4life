import {Briefcase, House, Info, Package} from "lucide-react";
import {defineType, type DocumentRule} from "sanity";
import {languageField} from "../fields/language";
import {
  languageSubtitle,
  onePerLanguage,
  pageGroups,
  sectionsField,
  seoField,
  slugField,
  titleField,
} from "../fields/page";
import {checkProductMentions} from "../../lib/validation";
import {topLevelPageTypes} from "../../../lib/pageTypes";

/**
 * Pages that exist once per language: the site looks them up by type and language.
 * Translations are created from the document's Translations menu; a second document in
 * the same language fails validation.
 */

const documentValidation = (label: string) => (rule: DocumentRule) => [
  rule.custom(onePerLanguage(label)),
  // Warns about product names typed as plain text and unknown {product:…} tokens
  rule.custom(checkProductMentions).warning(),
];

const preview = (path: (slug?: string) => string | undefined) => ({
  select: {title: "title", slug: "slug.current", language: "language"},
  prepare: ({title, slug, language}: {title?: string; slug?: string; language?: string}) => ({
    title: title || "Untitled",
    subtitle: languageSubtitle(language, path(slug)),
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
  preview: preview(() => "/"),
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About us",
  type: "document",
  icon: Info,
  groups: pageGroups,
  fields: [
    languageField,
    titleField(),
    slugField({
      uniqueAmong: topLevelPageTypes,
      description: "URL: /{language}/{slug}, e.g. /en/about.",
    }),
    sectionsField(),
    seoField,
  ],
  validation: documentValidation("About us"),
  preview: preview((slug) => `/${slug ?? ""}`),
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
    slugField({
      uniqueAmong: topLevelPageTypes,
      description:
        "URL of this page and the first part of every product's URL: /en/{slug}/{product}. Changing it also redirects every product page.",
    }),
    sectionsField(
      'Add a "Product cards" section and leave it empty to list all products automatically.',
    ),
    seoField,
  ],
  validation: documentValidation("Products"),
  preview: preview((slug) => `/${slug ?? ""}`),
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
    slugField({
      uniqueAmong: topLevelPageTypes,
      description:
        "URL of this page and the first part of every job's URL: /en/{slug}/{job}. Changing it also redirects every job page.",
    }),
    sectionsField('Add a "Job list" section to list all open jobs automatically.'),
    seoField,
  ],
  validation: documentValidation("Jobs"),
  preview: preview((slug) => `/${slug ?? ""}`),
});

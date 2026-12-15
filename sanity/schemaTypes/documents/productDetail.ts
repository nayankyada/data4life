import {Package} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {imageWithAlt} from "../fields/image";
import {languageSubtitle, pageGroups, sectionsField, seoField, slugField} from "../fields/page";

/**
 * One product page per language, like job details. Its `name` is the page title and the label
 * of every link and card pointing to it. URL: /en/solutions/{slug}, /de/loesungen/{slug}
 * (see lib/paths.ts).
 */
export const productDetail = defineType({
  name: "productDetail",
  title: "Product details",
  type: "document",
  icon: Package,
  groups: pageGroups,
  fields: [
    languageField,
    defineField({
      name: "name",
      title: "Product name",
      type: "string",
      group: "content",
      description:
        "Page title and label of every link and card pointing to this page. Rename the other translations too.",
      validation: (rule) => rule.required(),
    }),
    slugField({
      source: "name",
      description:
        'URL: /en/solutions/{slug} (German: /de/loesungen/{slug}). After a rename, click "Generate".',
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      group: "content",
      description: "Short description, shown on product cards.",
    }),
    imageWithAlt({name: "logo", group: "content"}),
    sectionsField(),
    seoField,
  ],
  preview: {
    select: {
      title: "name",
      slug: "slug.current",
      language: "language",
      media: "logo",
    },
    prepare: ({title, slug, language, media}) => ({
      title: title || "Untitled product",
      subtitle: languageSubtitle(language, slug ? `…/${slug}` : undefined),
      media,
    }),
  },
});

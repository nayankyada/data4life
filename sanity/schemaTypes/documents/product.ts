import {Package} from "lucide-react";
import {defineField, defineType} from "sanity";
import {imageWithAlt} from "../fields/image";

/**
 * A product is stored once and shared by all languages. Its name is the single
 * source for every mention on the site: page titles, navigation, buttons, cards,
 * alt text and SEO fields all read it from here.
 */
export const product = defineType({
  name: "product",
  type: "document",
  icon: Package,
  fields: [
    defineField({
      name: "name",
      type: "string",
      description: "Renaming here updates the name everywhere on the site, in every language.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      description:
        'URL of the product page (/en/solutions/{slug}). After a rename, click "Generate". The old URL then redirects automatically.',
      options: {source: "name"},
      validation: (rule) => rule.required(),
    }),
    imageWithAlt({name: "logo"}),
  ],
  preview: {
    select: {title: "name", subtitle: "slug.current", media: "logo"},
    prepare: ({title, subtitle, media}) => ({
      title,
      subtitle: subtitle ? `/${subtitle}` : undefined,
      media,
    }),
  },
});

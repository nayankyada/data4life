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
      name: "tokenKey",
      title: "Token key",
      type: "string",
      description:
        "Write {product:KEY} in any text field (headings, alt text, SEO, button labels) to show this product's current name, e.g. {product:collect}. Keep the key the same when renaming.",
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value) return true;
          if (!/^[a-z0-9-]+$/.test(value)) return "Lowercase letters, numbers and hyphens only";
          const id = context.document?._id.replace(/^drafts\./, "");
          const taken = await context
            .getClient({apiVersion: "2025-02-19"})
            .fetch<number>(
              `count(*[_type == "product" && !sanity::versionOf($id) && tokenKey == $key])`,
              {id, key: value},
            );
          return taken > 0 ? "Another product already uses this key" : true;
        }),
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
    select: {title: "name", slug: "slug.current", tokenKey: "tokenKey", media: "logo"},
    prepare: ({title, slug, tokenKey, media}) => ({
      title,
      subtitle: [tokenKey ? `{product:${tokenKey}}` : null, slug ? `/${slug}` : null]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});

import {defineField, defineType} from "sanity";

/**
 * Optional on purpose: anything left empty falls back on the frontend
 * (title → page title or product name, image → default image in Site Settings).
 */
export default defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      description:
        "Leave empty to use the page title (or the product name on product pages). Product names: write {product:KEY}, e.g. {product:collect}.",
      validation: (rule) => rule.max(60).warning("No more than 60 characters"),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 2,
      description: "Product names: write {product:KEY}, e.g. {product:collect}.",
      validation: (rule) => [
        rule.required().warning("A description helps search results"),
        rule.max(160).warning("No more than 160 characters"),
      ],
    }),
    defineField({
      name: "seoImage",
      title: "SEO image",
      type: "image",
      description: "Leave empty to use the default image from Site Settings.",
    }),
  ],
});

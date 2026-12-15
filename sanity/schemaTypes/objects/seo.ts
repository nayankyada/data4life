import {defineField, defineType} from "sanity";

/**
 * Optional on purpose: anything left empty falls back on the frontend
 * (title → page title or product name, description and image → defaults in Site Settings).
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
      description: "Leave empty to use the page title (or the product name on product pages).",
      validation: (rule) => rule.max(60).warning("No more than 60 characters"),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 2,
      validation: (rule) => [
        rule.required().warning("A description helps search results"),
        rule.max(160).warning("No more than 160 characters"),
      ],
    }),
    defineField({
      name: "seoImage",
      title: "Share image",
      type: "image",
      description:
        "Shown when the page is shared on social media. 1200 × 630 px. Leave empty to use the default image from Site Settings.",
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: "Describe the image for people who can't see it.",
        }),
      ],
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
      description:
        "The page stays online, but search engines are asked not to list it, and it is left out of the sitemap.",
    }),
  ],
});

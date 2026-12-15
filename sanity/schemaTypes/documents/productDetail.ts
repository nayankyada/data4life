import {Package} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {imageWithAlt} from "../fields/image";
import {languageSubtitle, pageGroups, sectionsField, seoField, slugField} from "../fields/page";
import {
  checkProductMentions,
  checkTokenKey,
  checkTokenKeyMatchesTranslations,
} from "../../lib/validation";

/**
 * One product page per language. Its `name` is the source for every mention of the product
 * in that language: page title, navigation, buttons, cards, alt text and SEO ({product:KEY}).
 * URL: /{language}/{Products page slug}/{slug}.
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
        "Renaming here updates the name everywhere on the site in this language. Rename the other translations too.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tokenKey",
      title: "Token key",
      type: "string",
      group: "content",
      description:
        "Write {product:KEY} in any text field (headings, alt text, SEO, button labels) to show this product's current name, e.g. {product:collect}. Use the same key in every language and keep it when renaming.",
      validation: (rule) => [
        rule.required().custom(checkTokenKey),
        rule.custom(checkTokenKeyMatchesTranslations).warning(),
      ],
    }),
    slugField({
      source: "name",
      description: 'URL: /en/{Products page slug}/{slug}. After a rename, click "Generate".',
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
  // Warns about product names typed as plain text and unknown {product:…} tokens
  validation: (rule) => rule.custom(checkProductMentions).warning(),
  preview: {
    select: {
      title: "name",
      slug: "slug.current",
      tokenKey: "tokenKey",
      language: "language",
      media: "logo",
    },
    prepare: ({title, slug, tokenKey, language, media}) => ({
      title: title || "Untitled product",
      subtitle: [
        languageSubtitle(language, slug ? `…/${slug}` : undefined),
        tokenKey && `{product:${tokenKey}}`,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});

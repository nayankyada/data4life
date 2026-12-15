import {FileText} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {
  checkProductMentions,
  findOtherInLanguage,
  isUniqueSlugPerLanguage,
} from "../../lib/validation";
import {reservedFirstSegments} from "../../../lib/paths";

type PageType = "standard" | "home" | "product";

const pageTypeOf = (document: unknown) =>
  ((document as {pageType?: PageType} | undefined)?.pageType ?? "standard") as PageType;

export const page = defineType({
  name: "page",
  type: "document",
  icon: FileText,
  groups: [
    {name: "content", title: "Content", default: true},
    {name: "seo", title: "SEO"},
  ],
  fields: [
    languageField,
    defineField({
      name: "pageType",
      type: "string",
      group: "content",
      initialValue: "standard",
      description:
        "Decides the URL. Homepage: /en. Product page: /en/solutions/{product}. Standard page: /en/{slug}.",
      options: {
        list: [
          {title: "Standard page", value: "standard"},
          {title: "Homepage", value: "home"},
          {title: "Product page", value: "product"},
        ],
        layout: "radio",
        direction: "horizontal",
      },
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (value !== "home") return true;
          const other = await findOtherInLanguage(context, 'pageType == "home"');
          return other ? "There is already a homepage in this language" : true;
        }),
    }),
    defineField({
      name: "product",
      type: "reference",
      to: [{type: "product"}],
      group: "content",
      description: "The page's title, URL and SEO fallbacks come from the product.",
      hidden: ({document}) => pageTypeOf(document) !== "product",
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (pageTypeOf(context.document) !== "product") return true;
          if (!value?._ref) return "Choose the product this page is about";
          const other = await findOtherInLanguage(
            context,
            'pageType == "product" && product._ref == $productId',
            {productId: value._ref},
          );
          return other ? "This product already has a page in this language" : true;
        }),
    }),
    defineField({
      name: "title",
      type: "string",
      group: "content",
      description: "Used in navigation and as the fallback SEO title.",
      hidden: ({document}) => pageTypeOf(document) === "product",
      validation: (rule) =>
        rule.custom((value, context) =>
          pageTypeOf(context.document) !== "product" && !value ? "Required" : true,
        ),
    }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description:
        "Changing the slug of a published page creates a redirect from the old URL automatically.",
      hidden: ({document}) => pageTypeOf(document) !== "standard",
      options: {source: "title", isUnique: isUniqueSlugPerLanguage},
      validation: (rule) =>
        rule.custom((value, context) => {
          if (pageTypeOf(context.document) !== "standard") return true;
          const slug = value?.current;
          if (!slug) return "Required";
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            return "Use lowercase letters, numbers and hyphens only";
          }
          if (reservedFirstSegments.includes(slug)) {
            return `"${slug}" is reserved for product pages`;
          }
          return true;
        }),
    }),
    defineField({name: "sections", type: "pageBuilder", group: "content"}),
    defineField({name: "seo", title: "SEO", type: "seo", group: "seo"}),
  ],
  // Warns about product names typed as plain text and unknown {product:…} tokens
  validation: (rule) => rule.custom(checkProductMentions).warning(),
  preview: {
    select: {
      title: "title",
      productName: "product.name",
      pageType: "pageType",
      slug: "slug.current",
      language: "language",
    },
    prepare({title, productName, pageType, slug, language}) {
      const lang = (language as string | undefined)?.toUpperCase() ?? "—";
      const kind =
        pageType === "home"
          ? "Homepage"
          : pageType === "product"
            ? "Product page"
            : `/${slug ?? ""}`;
      return {
        title: (pageType === "product" ? productName : title) || "Untitled page",
        subtitle: `${lang} · ${kind}`,
      };
    },
  },
});

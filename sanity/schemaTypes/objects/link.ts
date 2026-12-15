import {LinkIcon} from "lucide-react";
import {defineField, defineType} from "sanity";
import {pageTypes} from "../../../lib/pageTypes";

type LinkParent = {linkType?: "internal" | "external"};

const isInternal = (parent: unknown) => (parent as LinkParent | undefined)?.linkType !== "external";

export default defineType({
  name: "link",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "linkType",
      title: "Link to",
      type: "string",
      initialValue: "internal",
      options: {
        list: [
          {title: "Page on this site", value: "internal"},
          {title: "External URL", value: "external"},
        ],
        layout: "radio",
        direction: "horizontal",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "page",
      type: "reference",
      to: pageTypes.map((type) => ({type})),
      description:
        "Links follow the page, so they keep working when its slug changes. Only pages in this document's language are listed.",
      hidden: ({parent}) => !isInternal(parent),
      options: {
        filter: ({document}) =>
          document?.language
            ? {filter: "language == $language", params: {language: document.language}}
            : {},
      },
      validation: (rule) =>
        rule.custom((value, context) =>
          isInternal(context.parent) && !value ? "Choose a page" : true,
        ),
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "url",
      hidden: ({parent}) => isInternal(parent),
      validation: (rule) =>
        rule
          .uri({scheme: ["http", "https", "mailto", "tel"]})
          .custom((value, context) =>
            !isInternal(context.parent) && !value ? "Enter a URL" : true,
          ),
    }),
    defineField({
      name: "label",
      type: "string",
      description:
        "Optional for page links: leave empty to use the page's title (or, for product pages, the product name).",
      validation: (rule) =>
        rule.custom((value, context) =>
          !isInternal(context.parent) && !value ? "External links need a label" : true,
        ),
    }),
    defineField({
      name: "openInNewTab",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      label: "label",
      linkType: "linkType",
      pageTitle: "page.title",
      productName: "page.name",
      url: "url",
    },
    prepare({label, linkType, pageTitle, productName, url}) {
      const target = linkType === "external" ? url : (productName ?? pageTitle);
      return {
        title: label || target || "Untitled link",
        subtitle: linkType === "external" ? `External: ${url ?? ""}` : `Page: ${target ?? "—"}`,
      };
    },
  },
});

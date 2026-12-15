import {CornerDownRight} from "lucide-react";
import {defineField, defineType} from "sanity";
import {pageTypes} from "../../../lib/pageTypes";

type RedirectParent = {destinationType?: "internal" | "external"};

const isInternal = (document: unknown) =>
  (document as RedirectParent | undefined)?.destinationType !== "external";

/**
 * Served by proxy.ts as an HTTP redirect (step 4). Stored once, not per language:
 * the source path already contains the language (/en/..., /de/...).
 */
export const redirect = defineType({
  name: "redirect",
  type: "document",
  icon: CornerDownRight,
  fields: [
    defineField({
      name: "source",
      title: "Old path",
      type: "string",
      description: 'Path only, starting with "/", e.g. /en/our-solutions/d4l-collect',
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value) return true;
          if (!value.startsWith("/")) return 'Must start with "/"';
          if (/\s|\?|#/.test(value)) return "No spaces, query strings or # fragments";
          const id = context.document?._id.replace(/^drafts\./, "");
          const duplicates = await context
            .getClient({apiVersion: "2025-02-19"})
            .fetch<number>(
              `count(*[_type == "redirect" && !sanity::versionOf($id) && lower(source) in [lower($source), lower($source) + "/"]])`,
              {id, source: value.replace(/\/$/, "")},
            );
          return duplicates > 0 ? "Another redirect already uses this path" : true;
        }),
    }),
    defineField({
      name: "destinationType",
      title: "Redirect to",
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
      name: "destination",
      title: "Page",
      type: "reference",
      to: pageTypes.map((type) => ({type})),
      description: "Points at the page itself, so it keeps working when the page's URL changes.",
      hidden: ({document}) => !isInternal(document),
      validation: (rule) =>
        rule.custom((value, context) =>
          isInternal(context.document) && !value ? "Choose a page" : true,
        ),
    }),
    defineField({
      name: "externalUrl",
      title: "URL",
      type: "url",
      hidden: ({document}) => isInternal(document),
      validation: (rule) =>
        rule.custom((value, context) =>
          !isInternal(context.document) && !value ? "Enter a URL" : true,
        ),
    }),
    defineField({
      name: "statusCode",
      title: "Type",
      type: "string",
      initialValue: "301",
      options: {
        list: [
          {title: "301 – Permanent (moved for good)", value: "301"},
          {title: "302 – Temporary", value: "302"},
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "autoCreated",
      type: "boolean",
      readOnly: true,
      description: "Created automatically when a slug changed.",
      hidden: ({value}) => !value,
    }),
    defineField({name: "note", type: "text", rows: 2}),
  ],
  preview: {
    select: {
      source: "source",
      destinationType: "destinationType",
      pageTitle: "destination.title",
      productName: "destination.name",
      pageLanguage: "destination.language",
      externalUrl: "externalUrl",
      statusCode: "statusCode",
    },
    prepare({
      source,
      destinationType,
      pageTitle,
      productName,
      pageLanguage,
      externalUrl,
      statusCode,
    }) {
      const target =
        destinationType === "external"
          ? externalUrl
          : `${productName ?? pageTitle ?? "—"}${pageLanguage ? ` (${String(pageLanguage).toUpperCase()})` : ""}`;
      return {title: source || "No path", subtitle: `${statusCode ?? ""} → ${target ?? "—"}`};
    },
  },
});

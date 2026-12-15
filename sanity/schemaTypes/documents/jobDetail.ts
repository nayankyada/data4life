import {Briefcase} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {languageSubtitle, pageGroups, seoField, slugField, titleField} from "../fields/page";
import {checkProductMentions} from "../../lib/validation";

/** One job per language. URL: /{language}/{Jobs page slug}/{slug}. */
export const jobDetail = defineType({
  name: "jobDetail",
  title: "Job details",
  type: "document",
  icon: Briefcase,
  groups: pageGroups,
  fields: [
    languageField,
    titleField("Job title. Used in the job list, as the page heading and as the SEO title."),
    slugField({description: "URL: /en/{Jobs page slug}/{slug}."}),
    defineField({name: "department", type: "string", group: "content"}),
    defineField({
      name: "location",
      type: "string",
      group: "content",
      description: 'e.g. "Potsdam", "Berlin" or "Remote"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "employmentType",
      type: "string",
      group: "content",
      initialValue: "fullTime",
      options: {
        list: [
          {title: "Full-time", value: "fullTime"},
          {title: "Part-time", value: "partTime"},
          {title: "Working student", value: "workingStudent"},
          {title: "Internship", value: "internship"},
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      group: "content",
      description: "Shown in the job list.",
    }),
    defineField({name: "description", type: "blockContent", group: "content"}),
    defineField({
      name: "applyUrl",
      title: "Apply link",
      type: "url",
      group: "content",
      validation: (rule) => rule.uri({scheme: ["http", "https", "mailto"]}),
    }),
    seoField,
  ],
  // Warns about product names typed as plain text and unknown {product:…} tokens
  validation: (rule) => rule.custom(checkProductMentions).warning(),
  preview: {
    select: {title: "title", location: "location", language: "language", slug: "slug.current"},
    prepare: ({title, location, language, slug}) => ({
      title: title || "Untitled job",
      subtitle: [languageSubtitle(language, slug ? `…/${slug}` : undefined), location]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});

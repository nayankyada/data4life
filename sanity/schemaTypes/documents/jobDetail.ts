import {Briefcase} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {languageSubtitle, pageGroups, seoField, slugField, titleField} from "../fields/page";

/** One job per language. URL: /en/careers/{slug}, /de/karriere/{slug} (see lib/paths.ts). */
export const jobDetail = defineType({
  name: "jobDetail",
  title: "Job details",
  type: "document",
  icon: Briefcase,
  groups: pageGroups,
  fields: [
    languageField,
    titleField("Job title. Used in the job list, as the page heading and as the SEO title."),
    slugField({description: "URL: /en/careers/{slug} (German: /de/karriere/{slug})."}),
    defineField({name: "department", type: "string", group: "content"}),
    defineField({
      name: "location",
      type: "string",
      group: "content",
      description: 'e.g. "Potsdam", "Berlin" or "Remote"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "country",
      type: "string",
      group: "content",
      initialValue: "DE",
      description: "Where the job is based. Needed for Google's job search.",
      options: {
        list: [
          {title: "Germany", value: "DE"},
          {title: "Singapore", value: "SG"},
        ],
        layout: "radio",
        direction: "horizontal",
      },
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
    defineField({
      name: "datePosted",
      title: "Date posted",
      type: "date",
      group: "content",
      initialValue: () => new Date().toISOString().slice(0, 10),
      description: "Needed for Google's job search.",
      validation: (rule) => rule.required().warning("Google's job search needs a posting date"),
    }),
    defineField({
      name: "validThrough",
      title: "Open until",
      type: "date",
      group: "content",
      description: "Optional. After this date, search engines treat the job as closed.",
    }),
    seoField,
  ],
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

import {Briefcase} from "lucide-react";
import {defineField, defineType} from "sanity";
import {languageField} from "../fields/language";
import {checkProductMentions} from "../../lib/validation";

export const job = defineType({
  name: "job",
  type: "document",
  icon: Briefcase,
  fields: [
    languageField,
    defineField({name: "title", type: "string", validation: (rule) => rule.required()}),
    defineField({name: "department", type: "string"}),
    defineField({
      name: "location",
      type: "string",
      description: 'e.g. "Potsdam", "Berlin" or "Remote"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "employmentType",
      type: "string",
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
    defineField({name: "summary", type: "text", rows: 3}),
    defineField({
      name: "applyUrl",
      title: "Apply link",
      type: "url",
      validation: (rule) => rule.uri({scheme: ["http", "https", "mailto"]}),
    }),
  ],
  // Warns about product names typed as plain text and unknown {product:…} tokens
  validation: (rule) => rule.custom(checkProductMentions).warning(),
  preview: {
    select: {title: "title", location: "location", language: "language"},
    prepare: ({title, location, language}) => ({
      title,
      subtitle: [(language as string | undefined)?.toUpperCase(), location]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});

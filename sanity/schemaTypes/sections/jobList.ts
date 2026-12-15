import {Briefcase} from "lucide-react";
import {defineField, defineType} from "sanity";

/** Lists all published job pages in the page's language, linking to each. */
export const jobList = defineType({
  name: "jobList",
  title: "Job list",
  type: "object",
  icon: Briefcase,
  description: "Shows all open jobs in this page's language automatically.",
  fields: [
    defineField({name: "heading", type: "string"}),
    defineField({name: "intro", type: "text", rows: 2}),
    defineField({
      name: "emptyText",
      title: "Text when there are no open jobs",
      type: "string",
    }),
  ],
  preview: {
    select: {title: "heading"},
    prepare: ({title}) => ({title: title || "Untitled", subtitle: "Job list"}),
  },
});

import {Megaphone} from "lucide-react";
import {defineField, defineType} from "sanity";

export const callToAction = defineType({
  name: "callToAction",
  title: "Call to action",
  type: "object",
  icon: Megaphone,
  fields: [
    defineField({name: "heading", type: "string", validation: (rule) => rule.required()}),
    defineField({name: "text", type: "text", rows: 2}),
    defineField({
      name: "action",
      title: "Button",
      type: "link",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {title: "heading"},
    prepare: ({title}) => ({title: title || "Untitled", subtitle: "Call to action"}),
  },
});

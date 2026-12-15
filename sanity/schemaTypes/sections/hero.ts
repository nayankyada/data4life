import {Sparkles} from "lucide-react";
import {defineArrayMember, defineField, defineType} from "sanity";
import {imageWithAlt} from "../fields/image";

export const hero = defineType({
  name: "hero",
  type: "object",
  icon: Sparkles,
  fields: [
    defineField({name: "heading", type: "string", validation: (rule) => rule.required()}),
    defineField({name: "text", type: "text", rows: 3}),
    imageWithAlt(),
    defineField({
      name: "actions",
      title: "Buttons",
      type: "array",
      of: [defineArrayMember({type: "link"})],
      validation: (rule) => rule.max(2),
    }),
  ],
  preview: {
    select: {title: "heading", media: "image"},
    prepare: ({title, media}) => ({title: title || "Untitled", subtitle: "Hero", media}),
  },
});

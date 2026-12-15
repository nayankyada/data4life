import {ChartColumn} from "lucide-react";
import {defineArrayMember, defineField, defineType} from "sanity";

export const stats = defineType({
  name: "stats",
  title: "Stats",
  type: "object",
  icon: ChartColumn,
  fields: [
    defineField({name: "heading", type: "string"}),
    defineField({name: "intro", type: "text", rows: 2}),
    defineField({
      name: "items",
      title: "Stats",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "stat",
          type: "object",
          fields: [
            defineField({
              name: "value",
              type: "string",
              description: 'The figure as shown, e.g. "1.2M" or "80%".',
              validation: (rule) => rule.required(),
            }),
            defineField({name: "label", type: "string", validation: (rule) => rule.required()}),
            defineField({
              name: "source",
              type: "object",
              description: "Every stat needs a source.",
              validation: (rule) => rule.required(),
              fields: [
                defineField({
                  name: "title",
                  type: "string",
                  description: 'e.g. "WHO Global Report 2024"',
                  validation: (rule) => rule.required(),
                }),
                defineField({name: "url", title: "URL", type: "url"}),
              ],
            }),
          ],
          preview: {
            select: {value: "value", label: "label", source: "source.title"},
            prepare: ({value, label, source}) => ({
              title: `${value ?? ""} ${label ?? ""}`.trim() || "Untitled stat",
              subtitle: source ? `Source: ${source}` : "No source",
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: "heading", items: "items"},
    prepare: ({title, items}) => ({
      title: title || "Untitled",
      subtitle: `Stats · ${items?.length ?? 0} items`,
    }),
  },
});

import {LayoutGrid} from "lucide-react";
import {defineArrayMember, defineField, defineType} from "sanity";

export const productCards = defineType({
  name: "productCards",
  title: "Product cards",
  type: "object",
  icon: LayoutGrid,
  fields: [
    defineField({name: "heading", type: "string"}),
    defineField({name: "intro", type: "text", rows: 2}),
    defineField({
      name: "cards",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "productCard",
          type: "object",
          fields: [
            defineField({
              name: "product",
              type: "reference",
              to: [{type: "product"}],
              description:
                "Name, logo and link come from the product, so a rename updates this card.",
              validation: (rule) => rule.required(),
            }),
            defineField({name: "description", type: "text", rows: 3}),
          ],
          preview: {
            select: {title: "product.name", subtitle: "description", media: "product.logo"},
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: "heading", cards: "cards"},
    prepare: ({title, cards}) => ({
      title: title || "Untitled",
      subtitle: `Product cards · ${cards?.length ?? 0} products`,
    }),
  },
});

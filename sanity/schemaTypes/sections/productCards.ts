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
      description:
        "Leave empty to show every product in this page's language. Pick products to choose and order them yourself.",
      of: [
        defineArrayMember({
          name: "productCard",
          type: "object",
          fields: [
            defineField({
              name: "product",
              type: "reference",
              to: [{type: "productDetail"}],
              description:
                "Name, logo and link come from the product page, so a rename updates this card.",
              options: {
                filter: ({document}) =>
                  document?.language
                    ? {filter: "language == $language", params: {language: document.language}}
                    : {},
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              type: "text",
              rows: 3,
              description: "Leave empty to use the product's summary.",
            }),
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
      subtitle: `Product cards · ${cards?.length ? `${cards.length} products` : "all products"}`,
    }),
  },
});

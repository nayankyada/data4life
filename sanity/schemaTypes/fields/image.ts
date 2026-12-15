import {defineField} from "sanity";

type ImageFieldOptions = {
  name?: string;
  title?: string;
  description?: string;
  required?: boolean;
  group?: string;
};

/** Image with hotspot and a required alt text, shared by all sections. */
export const imageWithAlt = ({
  name = "image",
  title,
  description,
  required = false,
  group,
}: ImageFieldOptions = {}) =>
  defineField({
    name,
    title,
    description,
    group,
    type: "image",
    options: {hotspot: true},
    fields: [
      defineField({
        name: "alt",
        title: "Alternative text",
        type: "string",
        description:
          "Describe the image for screen readers and search engines. Product names: write {product:KEY}, e.g. {product:collect}.",
        validation: (rule) => rule.required().warning("Alt text helps accessibility and SEO"),
      }),
    ],
    validation: required ? (rule) => rule.required() : undefined,
  });

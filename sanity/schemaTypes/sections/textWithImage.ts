import {Columns2} from "lucide-react";
import {defineField, defineType} from "sanity";
import {imageWithAlt} from "../fields/image";

export const textWithImage = defineType({
  name: "textWithImage",
  title: "Text with image",
  type: "object",
  icon: Columns2,
  fields: [
    defineField({name: "heading", type: "string"}),
    defineField({name: "body", type: "blockContent", validation: (rule) => rule.required()}),
    imageWithAlt({required: true}),
    defineField({
      name: "imagePlacement",
      type: "string",
      initialValue: "end",
      options: {
        list: [
          {title: "Image after text", value: "end"},
          {title: "Image before text", value: "start"},
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
  ],
  preview: {
    select: {title: "heading", media: "image"},
    prepare: ({title, media}) => ({
      title: title || "Untitled",
      subtitle: "Text with image",
      media,
    }),
  },
});

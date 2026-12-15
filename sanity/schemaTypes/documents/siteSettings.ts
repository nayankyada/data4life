import {Settings} from "lucide-react";
import {defineArrayMember, defineField, defineType} from "sanity";
import {imageWithAlt} from "../fields/image";
import {pageTypes} from "../../../lib/pageTypes";

const navigationField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    group: "navigation",
    description:
      "Pick pages in any language: each language shows its own translation, labelled with that page's title (or product name).",
    of: [defineArrayMember({type: "reference", to: pageTypes.map((type) => ({type}))})],
    validation: (rule) => rule.unique(),
  });

/** Brand basics, stored once and used across the whole site. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  icon: Settings,
  groups: [
    {name: "brand", title: "Brand", default: true},
    {name: "navigation", title: "Navigation"},
  ],
  fields: [
    defineField({
      name: "organisationName",
      type: "string",
      group: "brand",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "about",
      title: "About Data4Life",
      type: "internationalizedArrayText",
      group: "brand",
      description:
        "One line about the organisation, per language. Used in the footer and metadata.",
    }),
    defineField({
      name: "primaryColor",
      title: "Main colour",
      type: "simplerColor",
      group: "brand",
      validation: (rule) => rule.required(),
    }),
    imageWithAlt({name: "logo", group: "brand", required: true}),
    defineField({
      name: "defaultSeoImage",
      title: "Default SEO image",
      type: "image",
      group: "brand",
      description: "Used when a page has no SEO image of its own.",
    }),
    navigationField("headerNavigation", "Header navigation"),
    navigationField("footerNavigation", "Footer navigation"),
  ],
  preview: {
    prepare: () => ({title: "Site Settings"}),
  },
});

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
    {name: "seo", title: "SEO"},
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
      name: "favicon",
      title: "Favicon",
      type: "image",
      group: "brand",
      description:
        "Square icon, at least 512 × 512 px (SVG or PNG). Used for the browser tab, home screen and app icons.",
    }),
    defineField({
      name: "defaultSeoImage",
      title: "Default share image",
      type: "image",
      group: "seo",
      description:
        "Shown when a page is shared on social media and has no SEO image of its own. 1200 × 630 px.",
    }),
    defineField({
      name: "defaultSeoDescription",
      title: "Default SEO description",
      type: "internationalizedArrayText",
      group: "seo",
      description:
        "Per language. Used when a page has no SEO description of its own. Leave empty to use the About line.",
    }),
    defineField({
      name: "socialProfiles",
      title: "Social media profiles",
      type: "array",
      group: "seo",
      description:
        "Full URLs, e.g. the LinkedIn page. Tells search engines these profiles belong to the organisation.",
      of: [defineArrayMember({type: "url"})],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "twitterHandle",
      title: "X (Twitter) handle",
      type: "string",
      group: "seo",
      description: "Optional, e.g. @data4life",
      validation: (rule) =>
        rule.custom((value) =>
          !value || /^@\w{1,15}$/.test(value) ? true : "Start with @, letters, digits and _ only",
        ),
    }),
    navigationField("headerNavigation", "Header navigation"),
    navigationField("footerNavigation", "Footer navigation"),
  ],
  preview: {
    prepare: () => ({title: "Site Settings"}),
  },
});

import {defineField, defineType} from "sanity";
import {HomeIcon} from "lucide-react";

export const home = defineType({
  name: "home",
  title: "Home Page",
  type: "document",
  icon: HomeIcon,
  groups: [{name: "seo", title: "SEO"}],
  fields: [
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "seo.seoTitle",
      subtitle: "seo.seoDescription",
    },
  },
});

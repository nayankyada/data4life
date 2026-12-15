import {defineField} from "sanity";
import {checkSlugFormat, findOtherInLanguage, isUniqueSlugAmong} from "../../lib/validation";

/** Field groups shared by all page types. */
export const pageGroups = [
  {name: "content", title: "Content", default: true},
  {name: "seo", title: "SEO"},
];

export const titleField = (description = "Used in navigation, link labels and as the SEO title.") =>
  defineField({
    name: "title",
    type: "string",
    group: "content",
    description,
    validation: (rule) => rule.required(),
  });

/**
 * URL segment of the page. `uniqueAmong` lists the types that share the same position in the
 * URL (default: only this type). Changing it on a published page creates a redirect.
 */
export const slugField = ({
  source = "title",
  uniqueAmong,
  description,
}: {
  source?: string;
  uniqueAmong?: readonly string[];
  description: string;
}) =>
  defineField({
    name: "slug",
    type: "slug",
    group: "content",
    description: `${description} Changing it on a published page creates a redirect from the old URL automatically.`,
    options: {source, isUnique: isUniqueSlugAmong(uniqueAmong)},
    validation: (rule) => rule.custom(checkSlugFormat),
  });

export const sectionsField = (description?: string) =>
  defineField({name: "sections", type: "pageBuilder", group: "content", description});

export const seoField = defineField({name: "seo", title: "SEO", type: "seo", group: "seo"});

/** Document-level rule for pages that exist once per language (Home, About us, Products, Jobs). */
export const onePerLanguage =
  (label: string) => async (_: unknown, context: Parameters<typeof findOtherInLanguage>[0]) => {
    const other = await findOtherInLanguage(context, "true");
    return other ? `There is already a ${label} page in this language (${other})` : true;
  };

/** "EN · /about" style preview subtitle. */
export const languageSubtitle = (language: unknown, path?: string) =>
  [typeof language === "string" ? language.toUpperCase() : "—", path].filter(Boolean).join(" · ");

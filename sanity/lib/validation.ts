import type {SanityDocument, SlugValidationContext, ValidationContext} from "sanity";

const apiVersion = "2025-02-19";

const publishedId = (id: string) => id.replace(/^drafts\./, "");

/**
 * Slug must be unique among documents of the same type *and language*,
 * so /en/about and /de/about can coexist. Ignores the document's own draft/versions.
 */
export async function isUniqueSlugPerLanguage(slug: string, context: SlugValidationContext) {
  const {document, getClient} = context;
  if (!document) return true;

  return getClient({apiVersion}).fetch<boolean>(
    `!defined(*[
      !sanity::versionOf($id) &&
      _type == $type &&
      slug.current == $slug &&
      language == $language
    ][0]._id)`,
    {
      id: publishedId(document._id),
      type: document._type,
      slug,
      language: (document.language as string | undefined) ?? null,
    },
  );
}

/**
 * Returns the _id of another document of the same type and language that matches `filter`,
 * or null. Used for "only one homepage per language" style rules.
 */
export async function findOtherInLanguage(
  context: ValidationContext,
  filter: string,
  params: Record<string, unknown> = {},
) {
  const document = context.document as SanityDocument | undefined;
  if (!document?.language) return null;

  return context.getClient({apiVersion}).fetch<string | null>(
    `*[
      !sanity::versionOf($id) &&
      _type == $type &&
      language == $language &&
      ${filter}
    ][0]._id`,
    {
      ...params,
      id: publishedId(document._id),
      type: document._type,
      language: document.language,
    },
  );
}

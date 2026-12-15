import type {SanityDocument, SlugValidationContext, ValidationContext} from "sanity";

const apiVersion = "2025-02-19";

const publishedId = (id: string) => id.replace(/^drafts\./, "");

/**
 * Slug must be unique among documents of the given types (default: the document's own type)
 * *in the same language*, so /en/solutions/x and /de/loesungen/x can coexist.
 * Ignores the document's own draft/versions.
 */
export const isUniqueSlugAmong =
  (types?: readonly string[]) => async (slug: string, context: SlugValidationContext) => {
    const {document, getClient} = context;
    if (!document) return true;

    return getClient({apiVersion}).fetch<boolean>(
      `!defined(*[
        !sanity::versionOf($id) &&
        _type in $types &&
        slug.current == $slug &&
        language == $language
      ][0]._id)`,
      {
        id: publishedId(document._id),
        types: types ?? [document._type],
        slug,
        language: (document.language as string | undefined) ?? null,
      },
    );
  };

/** Lowercase letters, numbers and single hyphens: one URL segment. */
export function checkSlugFormat(value: {current?: string} | undefined) {
  const slug = value?.current;
  if (!slug) return "Required";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return "Use lowercase letters, numbers and hyphens only";
  }
  return true;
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

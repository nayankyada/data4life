import type {SanityDocument, SlugValidationContext, ValidationContext} from "sanity";
import {collectStrings, productToken, productTokenPattern} from "../../lib/tokens";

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

/**
 * Document-level warning for translated content:
 * - a product's current name typed as plain text (it would not follow a rename)
 * - a {product:key} token whose key does not exist
 */
export async function checkProductMentions(
  document: SanityDocument | undefined,
  context: ValidationContext,
) {
  if (!document) return true;

  type ProductNameKey = {name?: string; tokenKey?: string};
  const products: ProductNameKey[] = await context
    .getClient({apiVersion})
    .fetch(`*[_type == "product"]{name, tokenKey}`);

  const text = collectStrings(document).join("\n");
  const problems: string[] = [];

  for (const {name, tokenKey} of products) {
    if (name && tokenKey && text.toLowerCase().includes(name.toLowerCase())) {
      problems.push(
        `"${name}" is typed as plain text. Use ${productToken(tokenKey)} or the inline "Product name" so a rename updates it.`,
      );
    }
  }

  const knownKeys = new Set(products.map((product) => product.tokenKey));
  const unknown = [...text.matchAll(productTokenPattern)]
    .map((match) => match[1])
    .filter((key) => !knownKeys.has(key));
  if (unknown.length > 0) {
    problems.push(
      `Unknown product token(s): ${[...new Set(unknown)].map(productToken).join(", ")}`,
    );
  }

  return problems.length > 0 ? problems.join(" ") : true;
}

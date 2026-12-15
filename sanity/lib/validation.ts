import type {SanityDocument, SlugValidationContext, ValidationContext} from "sanity";
import {collectStrings, productToken, productTokenPattern} from "../../lib/tokens";

const apiVersion = "2025-02-19";

const publishedId = (id: string) => id.replace(/^drafts\./, "");

/**
 * Slug must be unique among documents of the given types *in the same language*,
 * so /en/about and /de/about can coexist. Ignores the document's own draft/versions.
 * Top-level pages (About, Products, Jobs) share the first URL segment, so they are checked together.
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

type ProductNameKey = {_id: string; name?: string; tokenKey?: string};

/** Product names and token keys in one language (product details pages, drafts included). */
const fetchProducts = (context: ValidationContext, language: string): Promise<ProductNameKey[]> =>
  context
    .getClient({apiVersion})
    .fetch(`*[_type == "productDetail" && language == $language]{_id, name, tokenKey}`, {language});

/**
 * Document-level warning for translated content:
 * - a product's current name (in this language) typed as plain text: it would not follow a rename
 * - a {product:key} token whose key does not exist in this language
 */
export async function checkProductMentions(
  document: SanityDocument | undefined,
  context: ValidationContext,
) {
  const language = document?.language as string | undefined;
  if (!document || !language) return true;

  const products = await fetchProducts(context, language);
  // A product's own name field is where the name belongs
  const checked =
    document._type === "productDetail" ? {...document, name: undefined, slug: undefined} : document;
  const text = collectStrings(checked).join("\n");
  const problems: string[] = [];

  const named = new Map<string, string>();
  for (const {name, tokenKey} of products) {
    if (name && tokenKey) named.set(name, tokenKey);
  }
  for (const [name, tokenKey] of named) {
    if (text.toLowerCase().includes(name.toLowerCase())) {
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
      `Unknown product token(s) in this language: ${[...new Set(unknown)].map(productToken).join(", ")}`,
    );
  }

  return problems.length > 0 ? problems.join(" ") : true;
}

/**
 * Token key of a product details page: unique within its language, and (warning only)
 * the same in every translation, so {product:collect} works in all languages.
 */
export async function checkTokenKey(value: string | undefined, context: ValidationContext) {
  if (!value) return true;
  if (!/^[a-z0-9-]+$/.test(value)) return "Lowercase letters, numbers and hyphens only";
  const document = context.document as SanityDocument | undefined;
  const language = document?.language as string | undefined;
  if (!document || !language) return true;

  const id = publishedId(document._id);
  const taken = await context
    .getClient({apiVersion})
    .fetch<number>(
      `count(*[_type == "productDetail" && !sanity::versionOf($id) && language == $language && tokenKey == $key])`,
      {id, language, key: value},
    );
  return taken > 0 ? "Another product in this language already uses this key" : true;
}

export async function checkTokenKeyMatchesTranslations(
  value: string | undefined,
  context: ValidationContext,
) {
  const document = context.document as SanityDocument | undefined;
  if (!value || !document) return true;

  type Translation = {language?: string; key?: string};
  const others: Translation[] | null = await context
    .getClient({apiVersion})
    .fetch(
      `*[_type == "translation.metadata" && references($id)][0].translations[value._ref != $id].value->{language, "key": tokenKey}`,
      {id: publishedId(document._id)},
    );
  const different = (others ?? []).filter((other: Translation) => other.key && other.key !== value);
  return different.length > 0
    ? `Translations use a different key (${different
        .map((other: Translation) => `${other.language?.toUpperCase()}: ${other.key}`)
        .join(", ")}). Use the same key in every language.`
    : true;
}

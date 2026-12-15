/**
 * Product name placeholders for plain-text fields (headings, alt text, SEO, labels):
 * editors write "{product:collect}" and the site shows the product's current name.
 * The key ("collect") is a stable field on the product, so it survives renames.
 * Pure functions: used by the frontend (replacement) and the Studio (validation).
 */
export const productTokenPattern = /\{product:([a-z0-9-]+)\}/g;

export type ProductNames = ReadonlyMap<string, string>;

export const productToken = (key: string) => `{product:${key}}`;

export function replaceProductTokens(text: string, names: ProductNames): string {
  if (!text.includes("{product:")) return text;
  // Unknown keys stay visible so a mistake is easy to spot (and the Studio warns about it).
  return text.replace(productTokenPattern, (match, key: string) => names.get(key) ?? match);
}

/** Replaces tokens in every string of a query result. Keys starting with "_" are left alone. */
export function resolveTokensDeep<T>(value: T, names: ProductNames): T {
  if (typeof value === "string") return replaceProductTokens(value, names) as T;
  if (Array.isArray(value)) return value.map((item) => resolveTokensDeep(item, names)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        key.startsWith("_") ? item : resolveTokensDeep(item, names),
      ]),
    ) as T;
  }
  return value;
}

/** Every string in a value, with system keys ("_id", "_type", ...) skipped. */
export function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (!key.startsWith("_")) collectStrings(item, out);
    }
  }
  return out;
}

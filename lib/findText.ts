/**
 * Finds a phrase anywhere in the content, e.g. leftover "D4L Collect" after the rename.
 * Used by the Studio tool (sanity/tools/findText.tsx) and the CLI (scripts/find-text.ts).
 * No Next/Sanity imports, like lib/paths.ts.
 *
 * Matching ignores case and punctuation, so "D4L Collect" also finds "d4l-collect" (slugs,
 * file names) and "D4L-Collect". Every string is checked: headings, rich text, button labels,
 * image alt text, SEO fields, slugs.
 */
import {buildPagePath} from "./paths";

/** Documents that are not content: their text is meant to keep old names. */
export const findTextExcludedTypes = ["redirect", "translation.metadata"];

/** All content documents, including drafts and release versions. Run with perspective "raw". */
export const findTextQuery = `*[
  !(_type in $excluded) && !(_type match "sanity.*") && !(_type match "system.*") && !(_id in path("_.**"))
]`;

export type PathSegment = string | number | {_key: string};

export type TextMatch = {
  /** Path in Sanity's format, e.g. sections[_key=="a1"].heading, used to open the field. */
  path: string;
  /** Readable location, e.g. "sections › hero › heading". */
  field: string;
  text: string;
};

export type DocumentMatches = {
  _id: string;
  /** The document's ID without the drafts./versions. prefix. */
  publishedId: string;
  _type: string;
  status: "published" | "draft" | "release";
  /** Release name for status "release". */
  release?: string;
  language?: string;
  title: string;
  /** Public URL of the page, for page documents. */
  url: string | null;
  matches: TextMatch[];
};

export type SearchableDocument = {_id: string; _type: string; [field: string]: unknown};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function pathToString(path: PathSegment[]): string {
  return path.reduce<string>((result, segment) => {
    if (typeof segment === "number") return `${result}[${segment}]`;
    if (typeof segment === "object") return `${result}[_key=="${segment._key}"]`;
    return result ? `${result}.${segment}` : segment;
  }, "");
}

/** Rich text spans are matched on the text, but the link opens the block (spans have no field). */
function editablePath(path: PathSegment[]): PathSegment[] {
  const children = path.indexOf("children");
  return children > 0 ? path.slice(0, children) : path;
}

function readableField(labels: string[]) {
  return labels.filter((label, index) => label !== labels[index - 1]).join(" › ");
}

function collect(
  value: unknown,
  phrase: string,
  path: PathSegment[],
  labels: string[],
  out: TextMatch[],
) {
  if (typeof value === "string") {
    if (normalize(value).includes(phrase)) {
      out.push({path: pathToString(editablePath(path)), field: readableField(labels), text: value});
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const key = item && typeof item === "object" && "_key" in item ? item._key : undefined;
      collect(item, phrase, [...path, typeof key === "string" ? {_key: key} : index], labels, out);
    });
    return;
  }
  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;
    // Name nested objects by their type (e.g. "hero"), but not the document itself
    // or plain wrappers like rich text blocks, images and slugs
    const typeLabel =
      path.length > 0 &&
      typeof object._type === "string" &&
      !["block", "span", "slug", "image", "reference"].includes(object._type)
        ? [object._type]
        : [];
    const isSpan = object._type === "span";
    for (const [field, child] of Object.entries(object)) {
      // System fields (_id, _type, _ref, _key…) and asset references are not editable text
      if (field.startsWith("_") || field === "asset") continue;
      const hidden = field === "current" || field === "children" || (isSpan && field === "text");
      const label = hidden ? [] : [field];
      collect(child, phrase, [...path, field], [...labels, ...typeLabel, ...label], out);
    }
  }
}

function documentStatus(id: string): Pick<DocumentMatches, "publishedId" | "status" | "release"> {
  if (id.startsWith("drafts.")) return {publishedId: id.slice("drafts.".length), status: "draft"};
  const version = id.match(/^versions\.([^.]+)\.(.+)$/);
  if (version) return {publishedId: version[2], status: "release", release: version[1]};
  return {publishedId: id, status: "published"};
}

function documentTitle(document: SearchableDocument): string {
  for (const field of ["name", "title", "organisationName"]) {
    const value = document[field];
    if (typeof value === "string" && value) return value;
  }
  return document._id;
}

/** Every document that contains `phrase`, with each field where it occurs. */
export function findText(documents: SearchableDocument[], phrase: string): DocumentMatches[] {
  const needle = normalize(phrase);
  if (!needle) return [];

  return documents
    .flatMap((document): DocumentMatches[] => {
      const matches: TextMatch[] = [];
      collect(document, needle, [], [], matches);
      if (matches.length === 0) return [];
      const language = typeof document.language === "string" ? document.language : undefined;
      const slug = (document.slug as {current?: string} | undefined)?.current;
      return [
        {
          _id: document._id,
          _type: document._type,
          ...documentStatus(document._id),
          language,
          title: documentTitle(document),
          url: buildPagePath({_type: document._type, language, slug}),
          matches,
        },
      ];
    })
    .sort(
      (a, b) =>
        a._type.localeCompare(b._type) ||
        (a.language ?? "").localeCompare(b.language ?? "") ||
        a.title.localeCompare(b.title),
    );
}

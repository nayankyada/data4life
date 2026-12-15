/**
 * Lists every place a phrase still appears, e.g. "D4L Collect" after the rename to Nova Collect.
 * Same search as the Studio tool "Find text" (lib/findText.ts): all content documents,
 * including drafts and release versions; ignores case and punctuation, so slugs like
 * "d4l-collect" count too. Redirects are skipped (they keep old URLs on purpose).
 *
 *   pnpm find-text "D4L Collect"
 *   pnpm find-text "D4L Collect" --published   published content only (what the site shows)
 *
 * Exits with code 1 when something is found, so it can block a launch in CI.
 * Needs a token that can read drafts: SANITY_VIEWER_TOKEN or SANITY_STUDIO_TOKEN (.env.local).
 */
import {createClient} from "next-sanity";
import {
  findText,
  findTextExcludedTypes,
  findTextQuery,
  type SearchableDocument,
} from "../lib/findText";

const args = process.argv.slice(2).filter((arg) => arg !== "--");
const publishedOnly = args.includes("--published");
const phrase = args.filter((arg) => !arg.startsWith("--")).join(" ");
if (!phrase) {
  console.error('Usage: pnpm find-text "D4L Collect" [--published]');
  process.exit(2);
}

const token = process.env.SANITY_VIEWER_TOKEN ?? process.env.SANITY_STUDIO_TOKEN;
if (!token) throw new Error("No token: set SANITY_VIEWER_TOKEN in .env.local");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2025-02-19",
  token,
  useCdn: false,
  perspective: publishedOnly ? "published" : "raw",
});

async function main() {
  const documents = await client.fetch<SearchableDocument[]>(findTextQuery, {
    excluded: findTextExcludedTypes,
  });
  const results = findText(documents, phrase);
  const studio = `${process.env.NEXT_PUBLIC_DOMAIN_URL ?? "http://localhost:3000"}${process.env.NEXT_PUBLIC_SANITY_STUDIO_BASE_PATH ?? "/studio"}`;

  if (results.length === 0) {
    console.log(`No "${phrase}" found${publishedOnly ? " in published content" : ""}.`);
    return;
  }

  const total = results.reduce((sum, result) => sum + result.matches.length, 0);
  console.log(`"${phrase}": ${total} mention(s) in ${results.length} document(s)\n`);
  for (const result of results) {
    const status = result.status === "release" ? `release ${result.release}` : result.status;
    const language = result.language ? ` [${result.language}]` : "";
    console.log(`${result._type}${language}  ${result.title}  (${status})`);
    console.log(
      `  ${result.url ?? "no public URL"}  ·  ${studio}/intent/edit/id=${result.publishedId};type=${result._type}`,
    );
    for (const match of result.matches) {
      const text = match.text.length > 90 ? `${match.text.slice(0, 87)}...` : match.text;
      console.log(`    ${match.field}: ${JSON.stringify(text)}`);
    }
    console.log();
  }
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(2);
});

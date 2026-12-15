/** Structured data for search engines (lib/structuredData.ts). */
export function JsonLd({data}: {data: Record<string, unknown>}) {
  // "<" escaped so text from Sanity can never close the script tag
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: json}} />;
}

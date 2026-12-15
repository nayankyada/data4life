import {
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Container,
  Flex,
  Heading,
  Spinner,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import {TextSearch} from "lucide-react";
import {useEffect, useState, type FormEvent} from "react";
import {useClient, type Tool} from "sanity";
import {IntentLink} from "sanity/router";
import {
  findText,
  findTextExcludedTypes,
  findTextQuery,
  type DocumentMatches,
  type SearchableDocument,
} from "../../lib/findText";
import {pageTypeTitles, type PageType} from "../../lib/pageTypes";

/** Pre-filled with the old product name: the check to run before launching the rename. */
const defaultPhrase = "D4L Collect";

const statusTone = {published: "positive", draft: "caution", release: "primary"} as const;

function typeTitle(type: string) {
  if (type in pageTypeTitles) return pageTypeTitles[type as PageType];
  if (type === "siteSettings") return "Site Settings";
  return type;
}

function Result({result}: {result: DocumentMatches}) {
  return (
    <Card padding={4} radius={2} border>
      <Stack space={4}>
        <Flex align="center" gap={2} wrap="wrap">
          <Text weight="semibold">{result.title}</Text>
          <Badge>{typeTitle(result._type)}</Badge>
          {result.language && <Badge>{result.language.toUpperCase()}</Badge>}
          <Badge tone={statusTone[result.status]}>
            {result.status === "release" ? `Release: ${result.release}` : result.status}
          </Badge>
          {result.url && (
            <Text size={1} muted>
              <a href={result.url} target="_blank" rel="noreferrer">
                {result.url}
              </a>
            </Text>
          )}
        </Flex>
        <Stack space={3}>
          {result.matches.map((match, index) => (
            <IntentLink
              key={`${match.path}-${index}`}
              intent="edit"
              params={{id: result.publishedId, type: result._type, path: match.path}}
              style={{color: "inherit", textDecoration: "none"}}
            >
              <Card padding={3} radius={2} tone="transparent" border>
                <Stack space={2}>
                  <Text size={1} muted>
                    {match.field}
                  </Text>
                  <Text size={1}>{match.text}</Text>
                </Stack>
              </Card>
            </IntentLink>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}

type Query = {phrase: string; publishedOnly: boolean};
type Outcome = {query: Query; results: DocumentMatches[] | null; error: string | null};

function FindTextTool() {
  const client = useClient({apiVersion: "2025-02-19"});
  const [input, setInput] = useState(defaultPhrase);
  // A new object on every search, so searching the same phrase again refreshes the results
  const [query, setQuery] = useState<Query>({phrase: defaultPhrase, publishedOnly: false});
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => {
    let cancelled = false;
    client
      .withConfig({perspective: query.publishedOnly ? "published" : "raw"})
      .fetch<SearchableDocument[]>(findTextQuery, {excluded: findTextExcludedTypes})
      .then(
        (documents: SearchableDocument[]) => {
          if (!cancelled)
            setOutcome({query, results: findText(documents, query.phrase), error: null});
        },
        (caught: unknown) => {
          const error = caught instanceof Error ? caught.message : String(caught);
          if (!cancelled) setOutcome({query, results: null, error});
        },
      );
    return () => {
      cancelled = true;
    };
  }, [client, query]);

  const loading = outcome?.query !== query;
  const results = outcome?.results;
  const error = outcome?.error;
  const searchedFor = outcome?.query.phrase ?? "";

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setQuery({...query, phrase: input});
  };

  const total = results?.reduce((sum, result) => sum + result.matches.length, 0) ?? 0;

  return (
    <Box padding={4} style={{overflowY: "auto", height: "100%"}}>
      <Container width={2}>
        <Stack space={5}>
          <Stack space={3}>
            <Heading size={2}>Find text</Heading>
            <Text size={1} muted>
              Finds a word or name in every page, product, job and Site Settings: headings, rich
              text, buttons, image alt text, SEO fields and URLs. Use it after a rename to find what
              still says the old name. Case and punctuation are ignored, so “D4L Collect” also finds
              the URL “d4l-collect”. Product names inserted with “Product name” in rich text update
              by themselves and are not listed. Redirects are skipped: they keep old URLs on
              purpose.
            </Text>
          </Stack>

          <form onSubmit={onSubmit}>
            <Stack space={3}>
              <Flex gap={2}>
                <Box flex={1}>
                  <TextInput
                    value={input}
                    onChange={(event) => setInput(event.currentTarget.value)}
                    placeholder="e.g. D4L Collect"
                    aria-label="Text to find"
                  />
                </Box>
                <Button type="submit" text="Search" tone="primary" disabled={!input.trim()} />
              </Flex>
              <Flex as="label" align="center" gap={2}>
                <Checkbox
                  checked={query.publishedOnly}
                  onChange={(event) =>
                    setQuery({phrase: input, publishedOnly: event.currentTarget.checked})
                  }
                />
                <Text size={1}>Published only (what the website shows now)</Text>
              </Flex>
            </Stack>
          </form>

          {loading && <Spinner muted />}
          {error && (
            <Card padding={3} tone="critical" radius={2}>
              <Text size={1}>{error}</Text>
            </Card>
          )}
          {!loading && results && (
            <Stack space={3}>
              <Text size={1} weight="semibold">
                {results.length === 0
                  ? `No “${searchedFor}” found.`
                  : `“${searchedFor}”: ${total} mention${total === 1 ? "" : "s"} in ${results.length} document${results.length === 1 ? "" : "s"}. Click a mention to open the field.`}
              </Text>
              {results.map((result) => (
                <Result key={result._id} result={result} />
              ))}
            </Stack>
          )}
        </Stack>
      </Container>
    </Box>
  );
}

export const findTextTool: Tool = {
  name: "find-text",
  title: "Find text",
  icon: TextSearch,
  component: FindTextTool,
};

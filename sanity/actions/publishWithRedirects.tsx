import {useToast} from "@sanity/ui";
import {
  useClient,
  type DocumentActionComponent,
  type DocumentActionProps,
  type SanityClient,
} from "sanity";
import {buildPagePath, normalizePath} from "../../lib/paths";

const apiVersion = "2025-02-19";

type SluggedDocument = {
  language?: string;
  pageType?: string;
  slug?: {current?: string};
};

type RedirectSource = {source: string; pageId: string; note: string};

/** Old URLs that stop working when this publish goes through. */
async function findChangedUrls(
  client: SanityClient,
  {id, type, published, draft}: DocumentActionProps,
): Promise<RedirectSource[]> {
  const before = published as SluggedDocument | null;
  const after = draft as SluggedDocument | null;
  const oldSlug = before?.slug?.current;
  const newSlug = after?.slug?.current;
  if (!before || !after || !oldSlug || !newSlug || oldSlug === newSlug) return [];

  const note = `Created automatically: slug changed from "${oldSlug}" to "${newSlug}".`;

  // Standard page: /{lang}/{old-slug} → this page
  if (type === "page") {
    if (before.pageType !== "standard") return [];
    const source = buildPagePath({...before, slug: oldSlug});
    return source ? [{source, pageId: id, note}] : [];
  }

  // Product: every language's product page moves, e.g. /en/solutions/{old} and /de/loesungen/{old}
  if (type === "product") {
    const pages: {_id: string; language?: string}[] = await client.fetch(
      `*[_type == "page" && pageType == "product" && product._ref == $id && !(_id in path("drafts.**"))]{_id, language}`,
      {id},
    );
    return pages.flatMap((page): RedirectSource[] => {
      const source = buildPagePath({
        language: page.language,
        pageType: "product",
        productSlug: oldSlug,
      });
      return source ? [{source, pageId: page._id, note}] : [];
    });
  }

  return [];
}

/**
 * Creates the redirects, or re-points an existing redirect for the same old path.
 * Redirects reference the page (not its URL), so earlier redirects to it keep working too.
 */
async function saveRedirects(client: SanityClient, sources: RedirectSource[]) {
  const transaction = client.transaction();
  for (const {source, pageId, note} of sources) {
    const normalized = normalizePath(source);
    const existingId: string | null = await client.fetch(
      `*[_type == "redirect" && !(_id in path("drafts.**")) && lower(source) in [$path, $path + "/"]][0]._id`,
      {path: normalized},
    );
    const destination = {_type: "reference", _ref: pageId};
    if (existingId) {
      transaction.patch(existingId, {
        set: {destinationType: "internal", destination, statusCode: "301"},
      });
    } else {
      transaction.create({
        _type: "redirect",
        source: normalized,
        destinationType: "internal",
        destination,
        statusCode: "301",
        autoCreated: true,
        note,
      });
    }
  }
  await transaction.commit();
}

const wrapped = new WeakMap<DocumentActionComponent, DocumentActionComponent>();

/**
 * Wraps the Publish action of pages and products: publishing a changed slug first saves a
 * 301 from the old URL, so changing a slug never quietly breaks a link.
 */
export function withSlugRedirects(PublishAction: DocumentActionComponent): DocumentActionComponent {
  const cached = wrapped.get(PublishAction);
  if (cached) return cached;

  const PublishWithRedirects: DocumentActionComponent = (props) => {
    const original = PublishAction(props);
    const client = useClient({apiVersion});
    const toast = useToast();
    if (!original) return original;

    return {
      ...original,
      onHandle: async () => {
        try {
          const sources = await findChangedUrls(client, props);
          if (sources.length > 0) {
            await saveRedirects(client, sources);
            toast.push({
              status: "success",
              title: "Redirect created",
              description: `${sources.map((s) => s.source).join(", ")} now redirects to the new URL.`,
            });
          }
        } catch (error) {
          console.error("[redirects] could not create redirect", error);
          toast.push({
            status: "warning",
            title: "Publishing, but the redirect could not be created",
            description: "Add it by hand under Redirects.",
          });
        }
        original.onHandle?.();
      },
    };
  };
  PublishWithRedirects.action = PublishAction.action;

  wrapped.set(PublishAction, PublishWithRedirects);
  return PublishWithRedirects;
}

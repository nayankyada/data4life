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
  slug?: {current?: string};
};

type RedirectSource = {source: string; pageId: string; note: string};

/**
 * The old URL that stops working when this publish goes through, e.g. publishing a product
 * whose slug changed from "d4l-collect" to "nova-collect" frees /en/solutions/d4l-collect.
 * Only product and job pages have slugs; other pages have fixed URLs (lib/paths.ts).
 */
function findChangedUrl({id, type, published, draft}: DocumentActionProps): RedirectSource | null {
  const before = published as SluggedDocument | null;
  const after = draft as SluggedDocument | null;
  const oldSlug = before?.slug?.current;
  const newSlug = after?.slug?.current;
  if (!before || !after || !oldSlug || !newSlug || oldSlug === newSlug) return null;

  const source = buildPagePath({_type: type, language: before.language, slug: oldSlug});
  if (!source) return null;
  return {
    source,
    pageId: id,
    note: `Created automatically: slug changed from "${oldSlug}" to "${newSlug}".`,
  };
}

/**
 * Creates the redirect, or re-points an existing redirect for the same old path.
 * Redirects reference the page (not its URL), so earlier redirects to it keep working too,
 * and one that ends up pointing at its own path (slug changed back) is ignored by the proxy.
 */
async function saveRedirect(client: SanityClient, {source, pageId, note}: RedirectSource) {
  const normalized = normalizePath(source);
  const existingId: string | null = await client.fetch(
    `*[_type == "redirect" && !(_id in path("drafts.**")) && lower(source) in [$path, $path + "/"]][0]._id`,
    {path: normalized},
  );
  const destination = {_type: "reference", _ref: pageId};
  if (existingId) {
    await client
      .patch(existingId)
      .set({destinationType: "internal", destination, statusCode: "301"})
      .commit();
  } else {
    await client.create({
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

const wrapped = new WeakMap<DocumentActionComponent, DocumentActionComponent>();

/**
 * Wraps the Publish action of product and job pages: publishing a changed slug first saves a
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
          const changed = findChangedUrl(props);
          if (changed) {
            await saveRedirect(client, changed);
            toast.push({
              status: "success",
              title: "Redirect created",
              description: `${changed.source} now redirects to the new URL.`,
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

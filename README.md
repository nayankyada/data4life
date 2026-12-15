# Data4Life website: rebrand case study

Next.js 16 (App Router) and Sanity 5. The Studio is embedded in the site at `/studio`. All pages exist in English and German.

- **Live site:** https://data4life.vercel.app
- **Studio:** https://data4life.vercel.app/studio (viewer access on request)

The project started from my own Next.js + Sanity starter, which provided the Tailwind/shadcn setup, the embedded Studio, draft mode and the image, video and rich-text components. Everything Data4Life-specific was built for this case study:

- the content model and page builder
- English and German routing
- the rename and redirect setup
- the brand settings
- the "Find text" tool

**Content.** Texts are shortened from the public data4life.care site. Anything invented is marked **Dummy**: all three job roles, the brand colour and every image or logo (generated placeholders; nothing is copied from the real site).

---

## Run it

```bash
pnpm install
cp .env.example .env.local    # fill in the Sanity project ID and tokens (see below)
pnpm seed --reset             # load the demo content, in its "before the rebrand" state
pnpm dev                      # http://localhost:3000 and http://localhost:3000/studio
```

| Variable                                                      | What for                                                                                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | The Sanity project and dataset                                                                                                      |
| `SANITY_STUDIO_TOKEN`                                         | Server only. An Editor token, used by the seed script and by the server to read drafts                                              |
| `SANITY_VIEWER_TOKEN`                                         | A Viewer (read-only) token. It is sent to the browser for live preview in draft mode                                                |
| `NEXT_PUBLIC_DOMAIN_URL`                                      | Site URL, used for canonical/hreflang links and the sitemap                                                                         |
| `SITE_INDEXING`                                               | Optional. `false` keeps a production build out of search engines (e.g. a staging server). Vercel previews are blocked automatically |

Other commands:

- `pnpm find-text "D4L Collect"` lists every leftover mention of the old name (see [Rename](#1-rename-d4l-collect--nova-collect)).
- `pnpm seed --reset` restores the demo content, for example before a demo.
- `pnpm typegen` regenerates `sanity.types.ts` after a schema change.
- `pnpm build` runs typegen, lint and format, then the Next build. Pages are static, and product and job pages are pre-built from their Sanity slugs.

---

## Part 1: Pages and building blocks

Every page is a list of **sections**, so marketing can add, remove and reorder sections without a developer. There are six section types:

| Section        | Contents                                                |
| -------------- | ------------------------------------------------------- |
| Hero           | Heading, short text, image, buttons                     |
| Text and image | Heading, rich text, image left or right                 |
| Stats          | Figures, each with its **source** (title and link)      |
| Product cards  | Picked products, or all products in the page's language |
| Job list       | All open jobs in the page's language                    |
| Call to action | Heading, text, button                                   |

**Page types.** Each type has its own list in the Studio. Every document exists once per language, and the language versions are linked to each other with `@sanity/document-internationalization`.

| Type                | URL (EN / DE)                                  | Slug from Sanity? |
| ------------------- | ---------------------------------------------- | ----------------- |
| Home                | `/en`, `/de`                                   | no                |
| About us            | `/en/about`, `/de/unternehmen`                 | no                |
| Products (overview) | `/en/solutions`, `/de/loesungen`               | no                |
| Jobs (overview)     | `/en/careers`, `/de/karriere`                  | no                |
| Product details     | `/en/solutions/{slug}`, `/de/loesungen/{slug}` | yes               |
| Job details         | `/en/careers/{slug}`, `/de/karriere/{slug}`    | yes               |

**Why only two types have slugs.** The four main pages have fixed URLs, defined once in [lib/paths.ts](lib/paths.ts). Only product and job pages take their slug from Sanity. A slug change on the main pages would move a whole branch of the site, so that stays a developer decision, and editors can't break it by accident.

**Brand basics** are stored once, in **Site Settings**: name, the one-line "About Data4Life" text (EN and DE), main colour, logo and favicon. They are used in the header, the footer, page titles (`{page} | Data4Life`), Open Graph data, the browser theme colour and the brand colour used for buttons, links and accents. Header and footer menus are also set there. Menu items point to pages, so a menu label or link always matches the current page title and URL in each language.

---

## Part 2: The rebrand

### 1. Rename D4L Collect → Nova Collect

The product name is the **Name** field of the product page. There is one product page per language, because a name can differ between languages.

**What follows the name automatically:**

- the header and footer menus
- the product cards on the homepage and the solutions page
- buttons that link to the product without their own label
- the page title and SEO title (when no custom SEO title is set)
- the "Product name" element in rich text, which inserts the current name of the product in the same language

**What doesn't:** the name typed as plain text inside a sentence, such as a heading, image alt text or an SEO description. I tried placeholder tokens (`{product:collect}`) in those fields and removed them again. They make content hard to read and to edit, and a name inside a sentence often needs the sentence rewritten anyway, especially in German. Instead, the **Find text** tool lists every leftover mention, and one click opens the exact field.

**The rename, as an editor:**

1. **Products → D4L Collect (EN).** Change **Name** to "Nova Collect", click **Generate** next to the slug (→ `nova-collect`), then **Publish**. The Studio shows a "Redirect created" message: `/en/solutions/d4l-collect` now redirects (301) to `/en/solutions/nova-collect`.
2. Do the same in the German version (the **Translations** menu switches between them).
3. Open **Find text** in the top bar. It is pre-filled with "D4L Collect" and lists what's left, for example headings, alt text, SEO descriptions and job titles. Each entry links to its field.

The same check runs from the terminal. It exits with code 1 when anything is found, so it can block a deploy:

```bash
pnpm find-text "D4L Collect"               # drafts, releases and published content
pnpm find-text "D4L Collect" --published   # only what the site shows now
```

The search ignores case and punctuation, so it also finds `d4l-collect` in slugs. It skips redirects, which keep old URLs on purpose.

### 2. New URLs and redirects

| Page              | Old URL (data4life.care)           | New URL                                     |
| ----------------- | ---------------------------------- | ------------------------------------------- |
| Homepage          | `/en`, `/de`                       | `/en`, `/de` (unchanged)                    |
| D4L Collect       | `/en/our-solutions/d4l-collect`    | `/en/solutions/nova-collect`                |
|                   | `/de/unsere-loesungen/d4l-collect` | `/de/loesungen/nova-collect`                |
| About us          | `/en/about-us`                     | `/en/about`                                 |
|                   | `/de/ueber-uns`                    | `/de/unternehmen`                           |
| Jobs              | `/en/jobs`                         | `/en/careers`                               |
|                   | `/de/jobs`                         | `/de/karriere`                              |
| Job details (new) | n/a                                | `/en/careers/{slug}`, `/de/karriere/{slug}` |

Before the rename, the product page is at `/en/solutions/d4l-collect`. Old URLs always land on the current URL in **one** 301, with or without a trailing slash.

**How it works:**

- **Redirects are documents in the Studio** (**Redirects** list): old path → page (or an external URL), with a 301/302 choice and a note.
- **They point to the page, not to a URL.** When the page's slug changes later, every redirect to it follows. Old links never chain or break.
- **A slug change creates its own redirect.** The publish button on product and job pages adds a redirect from the old URL ([sanity/actions/publishWithRedirects.tsx](sanity/actions/publishWithRedirects.tsx)). If the slug is changed back, the same redirect is reused, so there is no loop.
- **Validation** blocks duplicate redirect paths and duplicate slugs within a language.
- **Serving:** [proxy.ts](proxy.ts) loads all redirects from Sanity, keeps them in memory for 30 seconds, and answers before any page renders. German URLs are served from the same route folders through next-intl's localized pathnames.

### 3. Launch plan: everything live at once

The rebrand touches many documents: both product pages, headings, alt texts, SEO fields, job titles and redirects. They should all go live together.

**With Content Releases** (a paid Sanity feature, and what I would use):

1. **Create a release**, for example "Rebrand: Nova Collect", in **Releases**. Set it to publish manually or at a scheduled time.
2. **Make every change inside the release:**
   - the product name and slug (EN and DE)
   - each leftover mention listed by **Find text** (it searches release versions too and labels them)
   - the redirects (see the note below)

   Until the release is published, nothing changes on the live site.

3. **Preview:** in **Presentation**, choose the release in the perspective menu. The site renders as it will look after launch, with live updates and click-to-edit. Check the menus, cards, product page and SEO titles in both languages.
4. **Check:** **Find text** for "D4L Collect" in the release shows nothing left except the old redirect paths, which are skipped on purpose. Run `pnpm find-text "D4L Collect"` as a last check.
5. **Publish the release.** All documents are published in one transaction. Pages refresh within 60 seconds, and redirects within 30 seconds; with the webhook from [Next steps](#next-steps), both refresh immediately.

> **Note on redirects in a release:** publishing a release doesn't run the per-document publish button, so the automatic slug redirect isn't created. Add the redirect `/en/solutions/d4l-collect` → Nova Collect (and the DE one) to the release by hand. Next step: move the automatic redirect to a Sanity Function that runs on every publish, so it covers releases, scheduled publishing and API edits.

**Without Releases** (free plan): make all changes as **drafts**, which never reach the live site, and preview them in Presentation with the "Drafts" perspective. Then publish the drafts together. One-by-one publishing leaves a few minutes of mixed state. A small script could publish all drafts in a single transaction instead.

---

## SEO

Everything is managed in the Studio and has a fallback, so an empty field never leaves a page without metadata.

**Per page** (SEO tab of every page):

| Field                       | Fallback when empty                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------- |
| SEO title                   | `{page title} \| Data4Life`. On product pages the page title is the product name, so it follows a rename |
| SEO description             | Default SEO description from Site Settings, then the About line                                          |
| Share image (with alt text) | Default share image from Site Settings, then the logo                                                    |
| Hide from search engines    | Off. When on: `noindex`, left out of the sitemap, and not offered as another language's version          |

**Site-wide** (Site Settings): favicon, default share image, default SEO description per language, social media profiles and X handle.

What the site produces from these:

- **Tags:** title, description, canonical URL, hreflang links between EN and DE (plus `x-default`), Open Graph (with `en_GB`/`de_DE` locales) and X cards.
- **Icons:** favicon, Apple touch icon and web manifest (`/manifest.webmanifest`), all generated from the one square **Favicon** image (PNG sizes via the Sanity image CDN). If no favicon is set, a placeholder is used.
- **`/sitemap.xml`:** built from Sanity, with every published page, its last-changed date and its other-language versions.
- **`/robots.txt`:** allows crawling only on the live site, and blocks `/studio` and `/api`. Vercel preview deployments, local builds and `SITE_INDEXING=false` block everything, and their pages also carry `noindex`.
- **Structured data (JSON-LD):**
  - Homepage: Organization (logo, social profiles) and WebSite.
  - Product pages: SoftwareApplication.
  - Job pages: JobPosting, for Google's job search. It uses the date posted, open-until date, employment type, location and country fields on each job.
  - Product and job pages: BreadcrumbList (Home → overview page → page).
- **URL hygiene:** old URLs redirect with a single 301, trailing slashes are removed with a 301, and unknown URLs return a real 404.

## How I'd set this up for real

- **Repository:** one Next.js app with the Studio embedded, as here, while one team owns both. Schema, queries and the generated types stay in sync in one pull request. If the Studio gets its own release cycle or more teams, split it into a pnpm workspace (`apps/web`, `apps/studio`, `packages/content` for the schema, queries and path helpers).
- **Environments:**
  - Sanity: datasets `production` and `staging`. Staging is refreshed from production, and schema changes are tried there first.
  - Vercel: every pull request gets a preview deployment on `staging`, and `main` deploys to production.
  - Tokens: per environment, read-only where possible.
- **Hosting:** Vercel, with on-demand revalidation (a Sanity webhook to a revalidate route, tagged by document type) instead of the 60-second timer, and the Studio deployed with the site.
- **Checks in CI:** typegen, `tsc`, lint, build, and schema validation (`sanity schema validate`). Before a launch, `pnpm find-text` for retired names. After a deploy, check structured data with Google's Rich Results Test and submit the sitemap in Search Console.
- **Editors:** Sanity roles (editors publish content; redirects and Site Settings limited to admins if needed), Content Releases for anything that has to go live together, and regular dataset backups (`sanity dataset export`).

## Next steps

1. **Redirects on publish, server-side:** a Sanity Function creates the slug redirect for every publish path (releases, schedules, API). A webhook clears the redirect cache, or pushes redirects to Vercel Edge Config, so new redirects work immediately.
2. **On-demand revalidation** from a Sanity webhook instead of the 60-second timer.
3. **Retired names in the Studio:** store former product names on the product, and show a warning while editing any text field that still contains one, in addition to the Find text tool.
4. **Import of all old URLs:** crawl data4life.care (or read the Kirby content folders) and create a redirect for every page, not just these four.
5. **More content and polish:** the remaining pages, real images and brand assets, a contact form, and the sitemap and robots rules checked against the new URLs.
6. **Tests:** unit tests for the URL and redirect helpers ([lib/paths.ts](lib/paths.ts), [lib/redirects.ts](lib/redirects.ts), [lib/findText.ts](lib/findText.ts)), plus a Playwright test that checks every old URL returns one 301 to the right page.

## Where things are

```
app/[locale]/                 pages: home, (pages)/about, solutions, solutions/[slug], careers, careers/[slug]
app/studio/                   embedded Sanity Studio
app/sitemap.ts, robots.ts, manifest.ts   sitemap, robots.txt and web manifest from Sanity
proxy.ts                      redirects, trailing slashes, language routing
lib/paths.ts                  every page URL is built here (site, proxy and Studio)
lib/redirects.ts              redirect lookup with cache
lib/findText.ts               leftover-name search (Studio tool and CLI)
lib/metadata.ts               page metadata: titles, hreflang, Open Graph, icons, noindex
lib/structuredData.ts         JSON-LD for home, products, jobs and breadcrumbs
i18n/                         languages, routing and UI texts (EN/DE)
sanity/schemaTypes/           documents, sections, fields
sanity/actions/               publish button that creates slug redirects
sanity/tools/findText.tsx     "Find text" Studio tool
scripts/seed.ts               demo content (pnpm seed --reset)
scripts/find-text.ts          leftover-name search in the terminal
```

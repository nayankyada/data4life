/**
 * Seeds the starting content (before the rebrand): the product "D4L Collect" and the pages.
 * Text is shortened from the public data4life.care site; anything invented is marked "Dummy".
 *
 * Run (needs a token with write access: SANITY_WRITE_TOKEN, or SANITY_STUDIO_TOKEN):
 *   npx sanity exec scripts/seed.ts
 * or with your Sanity CLI login, if that account is a member of the project:
 *   npx sanity exec scripts/seed.ts --with-user-token
 *
 * Uses createIfNotExists, so re-running never overwrites edits made in the Studio
 * (e.g. the product rename). Fixed IDs keep the script idempotent.
 */
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {createClient} from "next-sanity";

// Not getCliClient(): it fails to load sanity.cli.ts with this CLI/tsx version.
// `sanity exec` loads .env.local; `--with-user-token` adds SANITY_AUTH_TOKEN (your CLI login).
const token =
  process.env.SANITY_WRITE_TOKEN ??
  process.env.SANITY_AUTH_TOKEN ??
  process.env.SANITY_STUDIO_TOKEN;
if (!token) {
  throw new Error("No token: set SANITY_STUDIO_TOKEN in .env.local, or run with --with-user-token");
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2025-02-19",
  token,
  useCdn: false,
});
const key = () => randomUUID().slice(0, 12);

const ref = (id: string) => ({_type: "reference", _ref: id});
const span = (text: string) => ({_type: "span", _key: key(), text, marks: []});
const productName = (productId: string) => ({
  _type: "productName",
  _key: key(),
  product: ref(productId),
});
const block = (...children: object[]) => ({
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [],
  children,
});
const pageLink = (pageId: string, label?: string) => ({
  _type: "link",
  _key: key(),
  linkType: "internal",
  page: ref(pageId),
  ...(label ? {label} : {}),
  openInNewTab: false,
});

const PRODUCT = "product-collect";
const HOME_EN = "page-home-en";
const HOME_DE = "page-home-de";
const COLLECT_EN = "page-collect-en";
const COLLECT_DE = "page-collect-de";
const ABOUT_EN = "page-about-en";
const ABOUT_DE = "page-about-de";
const CAREERS_EN = "page-careers-en";
const CAREERS_DE = "page-careers-de";

const hero = (heading: string, text?: string) => ({
  _type: "hero",
  _key: key(),
  heading,
  ...(text ? {text} : {}),
});

/** Links translations the same way the Studio's Translations menu does. */
const translationMetadata = (id: string, pages: Record<string, string>) => ({
  _id: id,
  _type: "translation.metadata",
  schemaTypes: ["page"],
  translations: Object.entries(pages).map(([language, pageId]) => ({
    _key: key(),
    _type: "internationalizedArrayReferenceValue",
    language,
    value: {_type: "reference", _ref: pageId, _weak: true, _strengthenOnPublish: {type: "page"}},
  })),
});

/** Old data4life.care path → new page (301). Paths are stored without trailing slash. */
const redirect = (id: string, source: string, pageId: string) => ({
  _id: id,
  _type: "redirect",
  source,
  destinationType: "internal",
  destination: ref(pageId),
  statusCode: "301",
  note: "Old data4life.care URL (Kirby CMS).",
});

const documents: Record<string, unknown>[] = [
  {
    _id: PRODUCT,
    _type: "product",
    name: "D4L Collect",
    tokenKey: "collect",
    slug: {_type: "slug", current: "d4l-collect"},
  },
  {
    _id: COLLECT_EN,
    _type: "page",
    language: "en",
    pageType: "product",
    product: ref(PRODUCT),
    sections: [
      {
        _type: "hero",
        _key: key(),
        heading: "{product:collect}: Your Study. Your Participants. One Platform.",
        text: "{product:collect} lets you simultaneously collect multimodal patient-reported and sensor data and integrates it seamlessly into a unified dataset.",
      },
      {
        _type: "textWithImage",
        _key: key(),
        heading: "Set up and manage your studies in our web app",
        body: [
          block(
            span("With "),
            productName(PRODUCT),
            span(
              ", you set up an entire study within minutes using a no-coding configuration wizard, keep track of participation and download study data for further analysis.",
            ),
          ),
        ],
      },
      {
        _type: "callToAction",
        _key: key(),
        heading: "Want a compact overview of {product:collect}?",
        text: "Dummy: talk to our team about running your next study.",
        action: pageLink(HOME_EN, "Back to the homepage"),
      },
    ],
    seo: {
      _type: "seo",
      seoTitle: "{product:collect} | Data4Life",
      seoDescription:
        "Easily collect data from sensors and wearable devices in your digital health studies with {product:collect}.",
    },
  },
  {
    _id: HOME_EN,
    _type: "page",
    language: "en",
    pageType: "home",
    title: "Home",
    sections: [
      {
        _type: "hero",
        _key: key(),
        heading: "Clinical Research Software Built on Open Standards",
        text: "Developing open-source infrastructure for collecting, standardizing, and analyzing health data.",
      },
      {
        _type: "productCards",
        _key: key(),
        heading: "One interoperable ecosystem for real-world evidence generation",
        cards: [
          {
            _type: "productCard",
            _key: key(),
            product: ref(PRODUCT),
            description:
              "Design and conduct clinical or epidemiological studies through a secure researcher workspace and participant mobile application.",
          },
        ],
      },
      {
        _type: "callToAction",
        _key: key(),
        heading: "Collect multimodal health data",
        text: "Capture patient-reported outcomes, questionnaires, wearables and sensor data in HL7® FHIR® format.",
        // No label: the button shows the product page's title, i.e. the product name
        action: pageLink(COLLECT_EN),
      },
    ],
    seo: {
      _type: "seo",
      seoDescription:
        "Data4Life develops open-source software for collecting, standardizing, and analyzing health data.",
    },
  },
  // German versions and the remaining pages: page shells, filled with sections in step 6
  {
    _id: HOME_DE,
    _type: "page",
    language: "de",
    pageType: "home",
    title: "Startseite",
    sections: [
      hero(
        "Software für klinische Forschung auf Basis offener Standards",
        "Wir entwickeln Open-Source-Infrastruktur, um Gesundheitsdaten zu erheben, zu standardisieren und zu analysieren.",
      ),
    ],
  },
  {
    _id: COLLECT_DE,
    _type: "page",
    language: "de",
    pageType: "product",
    product: ref(PRODUCT),
    sections: [
      hero(
        "{product:collect}: Ihre Studie. Ihre Teilnehmenden. Eine Plattform.",
        "Mit {product:collect} erheben Sie gleichzeitig multimodale Patienten- und Sensordaten und führen sie in einem einheitlichen Datensatz zusammen.",
      ),
    ],
    seo: {_type: "seo", seoTitle: "{product:collect} | Data4Life"},
  },
  {
    _id: ABOUT_EN,
    _type: "page",
    language: "en",
    pageType: "standard",
    title: "About us",
    slug: {_type: "slug", current: "about"},
    sections: [
      hero(
        "About Data4Life",
        "Data4Life is a nonprofit digital health organisation in Potsdam, with colleagues in Berlin and Singapore, funded by the Hasso Plattner Foundation.",
      ),
    ],
  },
  {
    _id: ABOUT_DE,
    _type: "page",
    language: "de",
    pageType: "standard",
    title: "Über uns",
    slug: {_type: "slug", current: "unternehmen"},
    sections: [
      hero(
        "Über Data4Life",
        "Data4Life ist eine gemeinnützige Digital-Health-Organisation in Potsdam mit Kolleg*innen in Berlin und Singapur, gefördert von der Hasso Plattner Foundation.",
      ),
    ],
  },
  {
    _id: CAREERS_EN,
    _type: "page",
    language: "en",
    pageType: "standard",
    title: "Careers",
    slug: {_type: "slug", current: "careers"},
    sections: [hero("Careers at Data4Life")],
  },
  {
    _id: CAREERS_DE,
    _type: "page",
    language: "de",
    pageType: "standard",
    title: "Karriere",
    slug: {_type: "slug", current: "karriere"},
    sections: [hero("Karriere bei Data4Life")],
  },

  translationMetadata("translation-home", {en: HOME_EN, de: HOME_DE}),
  translationMetadata("translation-collect", {en: COLLECT_EN, de: COLLECT_DE}),
  translationMetadata("translation-about", {en: ABOUT_EN, de: ABOUT_DE}),
  translationMetadata("translation-careers", {en: CAREERS_EN, de: CAREERS_DE}),

  // Old URLs on data4life.care → new pages. The homepages (/en/, /de/) keep their path;
  // proxy.ts drops the trailing slash.
  redirect("redirect-old-collect-en", "/en/our-solutions/d4l-collect", COLLECT_EN),
  redirect("redirect-old-collect-de", "/de/unsere-loesungen/d4l-collect", COLLECT_DE),
  redirect("redirect-old-about-en", "/en/about-us", ABOUT_EN),
  redirect("redirect-old-about-de", "/de/ueber-uns", ABOUT_DE),
  redirect("redirect-old-jobs-en", "/en/jobs", CAREERS_EN),
  redirect("redirect-old-jobs-de", "/de/jobs", CAREERS_DE),
];

/** Brand basics, stored once. Logo and colour are placeholders (dummy). */
async function siteSettings() {
  const logo = await client.assets.upload(
    "image",
    readFileSync(join(process.cwd(), "scripts/assets/logo-placeholder.svg")),
    {filename: "data4life-logo-placeholder.svg"},
  );
  const about = (language: string, value: string) => ({
    _key: key(),
    _type: "internationalizedArrayTextValue",
    language,
    value,
  });
  return {
    _id: "siteSettings",
    _type: "siteSettings",
    organisationName: "Data4Life",
    about: [
      about(
        "en",
        "Data4Life is a nonprofit digital health organisation, funded by the Hasso Plattner Foundation, developing open-source software for clinical research.",
      ),
      about(
        "de",
        "Data4Life ist eine gemeinnützige Digital-Health-Organisation, gefördert von der Hasso Plattner Foundation, die Open-Source-Software für die klinische Forschung entwickelt.",
      ),
    ],
    primaryColor: {_type: "simplerColor", label: "Data4Life blue (placeholder)", value: "#1F4E8C"},
    logo: {
      _type: "image",
      asset: ref(logo._id),
      alt: "Data4Life logo (placeholder)",
    },
    // English pages; each language shows its own translation
    headerNavigation: [COLLECT_EN, ABOUT_EN, CAREERS_EN].map((id) => ({...ref(id), _key: key()})),
    footerNavigation: [ABOUT_EN, CAREERS_EN].map((id) => ({...ref(id), _key: key()})),
  };
}

async function main() {
  const existingSettings = await client.getDocument("siteSettings");
  if (!existingSettings) documents.push(await siteSettings());

  const transaction = client.transaction();
  for (const document of documents) transaction.createIfNotExists(document);
  const result = await transaction.commit();
  console.log(
    `Seeded ${documents.length} documents (existing ones left untouched).`,
    result.transactionId,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

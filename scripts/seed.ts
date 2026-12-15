/**
 * Seeds the content as it is *before* the rebrand: product "D4L Collect", all pages in
 * English and German, jobs, Site Settings and the redirects from the old data4life.care URLs.
 * Text is shortened from the public data4life.care site. Anything invented is marked "Dummy".
 * Images and logos are generated placeholders.
 *
 * Run (needs a token with write access: SANITY_WRITE_TOKEN, or SANITY_STUDIO_TOKEN):
 *   npx sanity exec scripts/seed.ts             create what is missing, never overwrite
 *   npx sanity exec scripts/seed.ts -- --reset  restore everything (e.g. before a demo):
 *                                                overwrites seeded documents and drops their
 *                                                drafts, renames the product back to
 *                                                "D4L Collect", removes automatically created
 *                                                redirects and documents of removed types
 * or with your Sanity CLI login, if that account is a member of the project:
 *   npx sanity exec scripts/seed.ts --with-user-token
 *
 * Fixed document IDs keep the script idempotent.
 */
import {randomUUID} from "node:crypto";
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
  // Drafts included, so --reset also finds unpublished documents
  perspective: "raw",
});

const reset = process.argv.includes("--reset");

/** Types that existed before the page types were split up. --reset deletes their documents. */
const removedTypes = ["page", "product", "job"];

// ---------------------------------------------------------------------------------------------
// Helpers

type Doc = {_id: string; _type: string; [key: string]: unknown};
type Lang = "en" | "de";

const key = () => randomUUID().slice(0, 12);
const ref = (id: string) => ({_type: "reference", _ref: id});
const slug = (current: string) => ({_type: "slug", current});
const span = (text: string, marks: string[] = []) => ({_type: "span", _key: key(), text, marks});
const productName = (productId: string) => ({
  _type: "productName",
  _key: key(),
  product: ref(productId),
});
const block = (...children: (string | object)[]) => ({
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [],
  children: children.map((child) => (typeof child === "string" ? span(child) : child)),
});
const bullet = (...children: (string | object)[]) => ({
  ...block(...children),
  listItem: "bullet",
  level: 1,
});
const heading = (text: string) => ({...block(text), style: "h3"});
const pageLink = (pageId: string, label?: string) => ({
  _type: "link",
  _key: key(),
  linkType: "internal",
  page: ref(pageId),
  ...(label ? {label} : {}),
  openInNewTab: false,
});
const externalLink = (url: string, label: string) => ({
  _type: "link",
  _key: key(),
  linkType: "external",
  url,
  label,
  openInNewTab: true,
});
const image = (assetId: string, alt: string) => ({_type: "image", asset: ref(assetId), alt});
const seo = (seoDescription: string, seoTitle?: string) => ({
  _type: "seo",
  ...(seoTitle ? {seoTitle} : {}),
  seoDescription,
});

const hero = (fields: {heading: string; text?: string; image?: object; actions?: object[]}) => ({
  _type: "hero",
  _key: key(),
  ...fields,
});
const textWithImage = (fields: {
  heading?: string;
  body: object[];
  image: object;
  imagePlacement?: "start" | "end";
}) => ({_type: "textWithImage", _key: key(), imagePlacement: "end", ...fields});
const stats = (fields: {heading?: string; intro?: string; items: object[]}) => ({
  _type: "stats",
  _key: key(),
  ...fields,
});
const stat = (value: string, label: string, source: string, url: string) => ({
  _type: "stat",
  _key: key(),
  value,
  label,
  source: {title: source, url},
});
/** No cards: the section lists every product in the page's language. */
const productCards = (fields: {heading?: string; intro?: string; cards?: object[]}) => ({
  _type: "productCards",
  _key: key(),
  ...fields,
});
const productCard = (productId: string, description?: string) => ({
  _type: "productCard",
  _key: key(),
  product: ref(productId),
  ...(description ? {description} : {}),
});
const callToAction = (fields: {heading: string; text?: string; action: object}) => ({
  _type: "callToAction",
  _key: key(),
  ...fields,
});
const jobList = (fields: {heading?: string; intro?: string; emptyText?: string}) => ({
  _type: "jobList",
  _key: key(),
  ...fields,
});

/** Links translations the same way the Studio's Translations menu does. */
const translationMetadata = (id: string, schemaType: string, docs: Record<Lang, string>) => ({
  _id: id,
  _type: "translation.metadata",
  schemaTypes: [schemaType],
  translations: Object.entries(docs).map(([language, docId]) => ({
    _key: key(),
    _type: "internationalizedArrayReferenceValue",
    language,
    value: {_type: "reference", _ref: docId, _weak: true, _strengthenOnPublish: {type: schemaType}},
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

// ---------------------------------------------------------------------------------------------
// Placeholder images (generated, so nothing is copied from the real site)

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const placeholderSvg = (
  label: string,
  width = 1200,
  height = 800,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#E8EEF6"/>
  <rect x="${width * 0.08}" y="${height * 0.12}" width="${width * 0.84}" height="${height * 0.76}" rx="24" fill="#FFFFFF" stroke="#1F4E8C" stroke-width="4" stroke-dasharray="16 12"/>
  <circle cx="${width / 2}" cy="${height * 0.42}" r="${height * 0.1}" fill="#1F4E8C" opacity="0.15"/>
  <text x="${width / 2}" y="${height * 0.62}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(height * 0.05)}" fill="#1F4E8C">${escapeXml(label)}</text>
  <text x="${width / 2}" y="${height * 0.7}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(height * 0.03)}" fill="#5B6B80">Placeholder image (dummy)</text>
</svg>`;

/** Icon-only product logo: no product name in the image, so a rename never leaves it stale. */
const productLogoSvg = (
  color: string,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <rect width="96" height="96" rx="20" fill="${color}"/>
  <circle cx="48" cy="48" r="22" fill="none" stroke="#FFFFFF" stroke-width="8"/>
  <circle cx="48" cy="48" r="6" fill="#FFFFFF"/>
</svg>`;

const siteLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="48" viewBox="0 0 240 48">
  <rect x="0" y="4" width="40" height="40" rx="8" fill="#1F4E8C"/>
  <text x="20" y="32" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">4</text>
  <text x="52" y="33" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#1F4E8C">Data4Life</text>
</svg>`;

/** Square placeholder favicon (dummy), same mark as the logo. */
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1F4E8C"/>
  <text x="256" y="352" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="272" font-weight="700" fill="#FFFFFF">4</text>
</svg>`;

async function uploadSvg(svg: string, filename: string) {
  const asset = await client.assets.upload("image", Buffer.from(svg), {filename});
  return asset._id;
}

// ---------------------------------------------------------------------------------------------
// IDs

const HOME = {en: "home-en", de: "home-de"};
const ABOUT = {en: "aboutPage-en", de: "aboutPage-de"};
const PRODUCTS = {en: "productsPage-en", de: "productsPage-de"};
const JOBS = {en: "jobsPage-en", de: "jobsPage-de"};
const COLLECT = {en: "productDetail-collect-en", de: "productDetail-collect-de"};
const D2E = {en: "productDetail-data2evidence-en", de: "productDetail-data2evidence-de"};
const JOB_FRONTEND = {en: "jobDetail-frontend-en", de: "jobDetail-frontend-de"};
const JOB_PM = {en: "jobDetail-product-manager-en", de: "jobDetail-product-manager-de"};
const JOB_COMMS = {en: "jobDetail-communications-en", de: "jobDetail-communications-de"};

const ABOUT_URL = "https://www.data4life.care/en/about-us/";
const JOBS_URL = "https://www.data4life.care/en/jobs/";

// ---------------------------------------------------------------------------------------------
// Documents

async function buildDocuments(): Promise<Doc[]> {
  const [
    siteLogo,
    collectLogo,
    d2eLogo,
    ecosystem,
    studySetup,
    participantApp,
    team,
    workplace,
    favicon,
  ] = await Promise.all([
    uploadSvg(siteLogoSvg, "data4life-logo-placeholder.svg"),
    uploadSvg(productLogoSvg("#1F4E8C"), "product-collect-logo-placeholder.svg"),
    uploadSvg(productLogoSvg("#2E7D6B"), "product-data2evidence-logo-placeholder.svg"),
    uploadSvg(placeholderSvg("Interoperable research ecosystem"), "ecosystem-placeholder.svg"),
    uploadSvg(placeholderSvg("Study setup in the web app"), "study-setup-placeholder.svg"),
    uploadSvg(placeholderSvg("Participant mobile app"), "participant-app-placeholder.svg"),
    uploadSvg(placeholderSvg("Our team"), "team-placeholder.svg"),
    uploadSvg(placeholderSvg("Working at Data4Life"), "workplace-placeholder.svg"),
    uploadSvg(faviconSvg, "data4life-favicon-placeholder.svg"),
  ]);

  const aboutStats = (language: Lang) =>
    language === "en"
      ? [
          stat("2017", "Founded", "Data4Life: About us", ABOUT_URL),
          stat("3", "Offices: Potsdam, Berlin and Singapore", "Data4Life: About us", ABOUT_URL),
          stat("2 months", "Remote work abroad per year", "Data4Life: Jobs", JOBS_URL),
        ]
      : [
          stat("2017", "Gegründet", "Data4Life: Über uns", ABOUT_URL),
          stat("3", "Standorte: Potsdam, Berlin und Singapur", "Data4Life: Über uns", ABOUT_URL),
          stat("2 Monate", "Remote-Arbeit im Ausland pro Jahr", "Data4Life: Jobs", JOBS_URL),
        ];

  // -- One-per-language pages ----------------------------------------------------------------
  const home: Doc[] = [
    {
      _id: HOME.en,
      _type: "home",
      language: "en",
      title: "Home",
      sections: [
        hero({
          heading: "Clinical Research Software Built on Open Standards",
          text: "Developing open-source infrastructure for collecting, standardizing, and analyzing health data.",
          image: image(ecosystem, "Illustration of an interoperable research ecosystem"),
          // No labels: the buttons show the pages' titles (the product page's is the product name)
          actions: [pageLink(COLLECT.en), pageLink(ABOUT.en)],
        }),
        productCards({
          heading: "One interoperable ecosystem for real-world evidence generation",
          cards: [
            productCard(
              COLLECT.en,
              "Design and conduct clinical or epidemiological studies through a secure researcher workspace and participant mobile application.",
            ),
            productCard(D2E.en),
          ],
        }),
        textWithImage({
          heading: "Technology built to advance interoperable clinical research",
          body: [
            block(
              "Healthcare systems generate vast amounts of valuable data that remain untapped due to fragmented technologies, disconnected systems, and multiple data standards.",
            ),
            block(
              "Built on HL7® FHIR® and the OMOP Common Data Model, Data4Life provides the infrastructure to support interoperable and reproducible clinical research worldwide.",
            ),
          ],
          image: image(participantApp, "D4L Collect participant app (placeholder image)"),
          imagePlacement: "start",
        }),
        stats({heading: "Data4Life at a glance", items: aboutStats("en")}),
        callToAction({
          heading: "Advance your research career",
          text: "The D4L Impact Program gives early-career researchers free access to Data4Life software, cloud infrastructure and hands-on support.",
          action: externalLink(
            "https://www.data4life.care/en/about-us/d4l-impact-program/",
            "Read more about the D4L Impact Program",
          ),
        }),
      ],
      seo: seo(
        "Data4Life develops open-source software for collecting, standardizing, and analyzing health data.",
      ),
    },
    {
      _id: HOME.de,
      _type: "home",
      language: "de",
      title: "Startseite",
      sections: [
        hero({
          heading: "Software für klinische Forschung auf Basis offener Standards",
          text: "Wir entwickeln Open-Source-Infrastruktur, um Gesundheitsdaten zu erheben, zu standardisieren und zu analysieren.",
          image: image(ecosystem, "Illustration eines interoperablen Forschungs-Ökosystems"),
          actions: [pageLink(COLLECT.de), pageLink(ABOUT.de)],
        }),
        productCards({
          heading: "Ein interoperables Ökosystem für Real-World-Evidenz",
          cards: [
            productCard(
              COLLECT.de,
              "Planen und führen Sie klinische oder epidemiologische Studien mit einem sicheren Arbeitsbereich für Forschende und einer App für Teilnehmende durch.",
            ),
            productCard(D2E.de),
          ],
        }),
        textWithImage({
          heading: "Technologie für interoperable klinische Forschung",
          body: [
            block(
              "Gesundheitssysteme erzeugen große Mengen wertvoller Daten, die wegen fragmentierter Technologien, getrennter Systeme und vieler Datenstandards ungenutzt bleiben.",
            ),
            block(
              "Auf Basis von HL7® FHIR® und dem OMOP Common Data Model stellt Data4Life die Infrastruktur für interoperable und reproduzierbare klinische Forschung bereit.",
            ),
          ],
          image: image(participantApp, "D4L Collect App für Teilnehmende (Platzhalterbild)"),
          imagePlacement: "start",
        }),
        stats({heading: "Data4Life auf einen Blick", items: aboutStats("de")}),
        callToAction({
          heading: "Bringen Sie Ihre Forschung voran",
          text: "Das D4L Impact Program bietet Nachwuchsforschenden kostenlosen Zugang zu Data4Life-Software, Cloud-Infrastruktur und persönlicher Unterstützung.",
          action: externalLink(
            "https://www.data4life.care/de/ueber-uns/d4l-impact-program/",
            "Mehr zum D4L Impact Program",
          ),
        }),
      ],
      seo: seo(
        "Data4Life entwickelt Open-Source-Software, um Gesundheitsdaten zu erheben, zu standardisieren und zu analysieren.",
      ),
    },
  ];

  const about: Doc[] = [
    {
      _id: ABOUT.en,
      _type: "aboutPage",
      language: "en",
      title: "About us",
      sections: [
        hero({
          heading: "We are Data4Life",
          text: "Everything we do is about making the world healthier by digitalizing health research.",
          image: image(team, "Data4Life team (placeholder image)"),
        }),
        textWithImage({
          heading: "Digital. Nonprofit. Secure.",
          body: [
            block(
              "Data4Life develops open science solutions for real-world health data, serving academia, pharmaceutical research, and global health authorities. Through our solutions ",
              productName(COLLECT.en),
              " and ",
              productName(D2E.en),
              ", we support the full workflow from real-world data capture and standardization to evidence generation.",
            ),
            block(
              "Data4Life is a nonprofit digital health organization supported by the Hasso Plattner Foundation, headquartered in Potsdam with additional offices in Berlin and Singapore.",
            ),
          ],
          image: image(ecosystem, "Illustration of an interoperable research ecosystem"),
          imagePlacement: "start",
        }),
        stats({
          heading: "Facts and figures",
          intro: "Every figure links to its source.",
          items: aboutStats("en"),
        }),
        callToAction({
          heading: "Join our team",
          text: "One vision, one team and a single clear mission to make a difference together.",
          action: pageLink(JOBS.en),
        }),
      ],
      seo: seo(
        "Data4Life is a nonprofit digital health organization in Potsdam, Berlin and Singapore, supported by the Hasso Plattner Foundation.",
      ),
    },
    {
      _id: ABOUT.de,
      _type: "aboutPage",
      language: "de",
      title: "Über uns",
      sections: [
        hero({
          heading: "Wir sind Data4Life",
          text: "Alles, was wir tun, soll die Welt gesünder machen, indem wir die Gesundheitsforschung digitalisieren.",
          image: image(team, "Das Data4Life-Team (Platzhalterbild)"),
        }),
        textWithImage({
          heading: "Digital. Gemeinnützig. Sicher.",
          body: [
            block(
              "Data4Life entwickelt Open-Science-Lösungen für Real-World-Gesundheitsdaten. Mit ",
              productName(COLLECT.de),
              " und ",
              productName(D2E.de),
              " unterstützen wir den gesamten Weg von der Datenerhebung bis zur Evidenz.",
            ),
            block(
              "Data4Life ist eine gemeinnützige Digital-Health-Organisation, gefördert von der Hasso Plattner Foundation, mit Sitz in Potsdam und Büros in Berlin und Singapur.",
            ),
          ],
          image: image(ecosystem, "Illustration eines interoperablen Forschungs-Ökosystems"),
          imagePlacement: "start",
        }),
        stats({
          heading: "Zahlen und Fakten",
          intro: "Jede Zahl verweist auf ihre Quelle.",
          items: aboutStats("de"),
        }),
        callToAction({
          heading: "Werden Sie Teil unseres Teams",
          text: "Eine Vision, ein Team und eine klare Mission: gemeinsam etwas bewegen.",
          action: pageLink(JOBS.de),
        }),
      ],
      seo: seo(
        "Data4Life ist eine gemeinnützige Digital-Health-Organisation in Potsdam, Berlin und Singapur, gefördert von der Hasso Plattner Foundation.",
      ),
    },
  ];

  const products: Doc[] = [
    {
      _id: PRODUCTS.en,
      _type: "productsPage",
      language: "en",
      title: "Solutions",
      sections: [
        hero({
          heading: "Our solutions",
          text: "Open-source software for every step from real-world data capture to evidence generation.",
        }),
        // No cards picked: lists every product page in English automatically
        productCards({}),
        callToAction({
          heading: "Want to know who builds them?",
          action: pageLink(ABOUT.en, "Learn more about Data4Life"),
        }),
      ],
      seo: seo("Data4Life's open-source solutions for clinical and real-world health research."),
    },
    {
      _id: PRODUCTS.de,
      _type: "productsPage",
      language: "de",
      title: "Lösungen",
      sections: [
        hero({
          heading: "Unsere Lösungen",
          text: "Open-Source-Software für jeden Schritt von der Datenerhebung bis zur Evidenz.",
        }),
        productCards({}),
        callToAction({
          heading: "Wer steckt dahinter?",
          action: pageLink(ABOUT.de, "Mehr über Data4Life"),
        }),
      ],
      seo: seo("Die Open-Source-Lösungen von Data4Life für klinische und Real-World-Forschung."),
    },
  ];

  const jobs: Doc[] = [
    {
      _id: JOBS.en,
      _type: "jobsPage",
      language: "en",
      title: "Careers",
      sections: [
        hero({
          heading: "Join our team",
          text: "One vision, one team and a single clear mission to make a difference together. We can't wait to meet you!",
        }),
        textWithImage({
          heading: "Why work with us?",
          body: [
            bullet("Meaningful work in a nonprofit environment that helps our society"),
            bullet("A diverse team at three locations: Berlin, Potsdam and Singapore"),
            bullet("Flexible working hours and up to two months of remote work abroad per year"),
            bullet("Support for conferences and training when you need it"),
          ],
          image: image(workplace, "Working at Data4Life (placeholder image)"),
        }),
        jobList({
          heading: "Open positions",
          intro: "Dummy: these roles are made up for the case study.",
          emptyText: "There are no open positions right now.",
        }),
        callToAction({heading: "Want to know more about us first?", action: pageLink(ABOUT.en)}),
      ],
      seo: seo("Join Data4Life in Berlin, Potsdam or Singapore."),
    },
    {
      _id: JOBS.de,
      _type: "jobsPage",
      language: "de",
      title: "Karriere",
      sections: [
        hero({
          heading: "Werden Sie Teil unseres Teams",
          text: "Eine Vision, ein Team und eine klare Mission: gemeinsam etwas bewegen. Wir freuen uns auf Sie!",
        }),
        textWithImage({
          heading: "Warum Data4Life?",
          body: [
            bullet("Sinnstiftende Arbeit in einer gemeinnützigen Organisation"),
            bullet("Ein vielfältiges Team an drei Standorten: Berlin, Potsdam und Singapur"),
            bullet(
              "Flexible Arbeitszeiten und bis zu zwei Monate Remote-Arbeit im Ausland pro Jahr",
            ),
            bullet("Unterstützung für Konferenzen und Weiterbildungen"),
          ],
          image: image(workplace, "Arbeiten bei Data4Life (Platzhalterbild)"),
        }),
        jobList({
          heading: "Offene Stellen",
          intro: "Dummy: Diese Stellen sind für die Fallstudie erfunden.",
          emptyText: "Zurzeit gibt es keine offenen Stellen.",
        }),
        callToAction({
          heading: "Möchten Sie uns erst besser kennenlernen?",
          action: pageLink(ABOUT.de),
        }),
      ],
      seo: seo("Arbeiten bei Data4Life in Berlin, Potsdam oder Singapur."),
    },
  ];

  // -- Product details -----------------------------------------------------------------------
  const productDetails: Doc[] = [
    {
      _id: COLLECT.en,
      _type: "productDetail",
      language: "en",
      name: "D4L Collect",
      slug: slug("d4l-collect"),
      summary: "Collect multimodal patient-reported and sensor data in one platform.",
      logo: image(collectLogo, "D4L Collect logo"),
      sections: [
        hero({
          heading: "D4L Collect: Your Study. Your Participants. One Platform.",
          text: "D4L Collect lets you simultaneously collect multimodal patient-reported and sensor data and integrates it seamlessly into a unified dataset.",
          image: image(studySetup, "D4L Collect study setup in the web app (placeholder image)"),
        }),
        textWithImage({
          heading: "Set up and manage your studies in our web app",
          body: [
            block("With ", productName(COLLECT.en), ", research teams can:"),
            bullet("Set up an entire study within minutes using a no-coding configuration wizard"),
            bullet("Keep track of participation and explore point-in-time data"),
            bullet("Download study data for further analysis or access it at any time"),
          ],
          image: image(studySetup, "D4L Collect study setup in the web app (placeholder image)"),
        }),
        textWithImage({
          heading: "Your study participants collect data in a mobile app",
          body: [
            bullet("Manage study participation by interacting with a single app"),
            bullet("Simplify device connection with a step-by-step guide"),
            bullet("Engage participants with configurable notifications and in-app messages"),
          ],
          image: image(participantApp, "D4L Collect participant app (placeholder image)"),
          imagePlacement: "start",
        }),
        callToAction({
          heading: "Want to run your next study with D4L Collect?",
          text: "Dummy: a contact form is not part of this case study.",
          action: pageLink(ABOUT.en, "Learn more about Data4Life"),
        }),
      ],
      seo: seo(
        "Easily collect data from sensors and wearable devices in your digital health studies with D4L Collect.",
      ),
    },
    {
      _id: COLLECT.de,
      _type: "productDetail",
      language: "de",
      name: "D4L Collect",
      slug: slug("d4l-collect"),
      summary: "Multimodale Patienten- und Sensordaten auf einer Plattform erheben.",
      logo: image(collectLogo, "D4L Collect Logo"),
      sections: [
        hero({
          heading: "D4L Collect: Ihre Studie. Ihre Teilnehmenden. Eine Plattform.",
          text: "Mit D4L Collect erheben Sie gleichzeitig multimodale Patienten- und Sensordaten und führen sie in einem einheitlichen Datensatz zusammen.",
          image: image(studySetup, "Studien-Setup in der D4L Collect Web-App (Platzhalterbild)"),
        }),
        textWithImage({
          heading: "Studien in unserer Web-App aufsetzen und verwalten",
          body: [
            block("Mit ", productName(COLLECT.de), " können Forschungsteams:"),
            bullet("Eine ganze Studie in wenigen Minuten ohne Programmierung einrichten"),
            bullet("Die Teilnahme verfolgen und aktuelle Daten auswerten"),
            bullet("Studiendaten jederzeit für weitere Analysen herunterladen"),
          ],
          image: image(studySetup, "Studien-Setup in der D4L Collect Web-App (Platzhalterbild)"),
        }),
        callToAction({
          heading: "Ihre nächste Studie mit D4L Collect?",
          text: "Dummy: Ein Kontaktformular ist nicht Teil dieser Fallstudie.",
          action: pageLink(ABOUT.de, "Mehr über Data4Life"),
        }),
      ],
      seo: seo(
        "Erheben Sie mit D4L Collect einfach Daten aus Sensoren und Wearables in Ihren digitalen Gesundheitsstudien.",
      ),
    },
    {
      _id: D2E.en,
      _type: "productDetail",
      language: "en",
      name: "Data2Evidence",
      slug: slug("data2evidence"),
      summary:
        "Transform source data into the OMOP Common Data Model, run analyses, and generate reproducible real-world evidence in one workspace.",
      logo: image(d2eLogo, "Data2Evidence logo"),
      sections: [
        hero({
          heading: "Data2Evidence: From source data to evidence",
          text: "Standardize and analyze healthcare data in one integrated workspace, built on the OMOP Common Data Model.",
          image: image(ecosystem, "Illustration of an interoperable research ecosystem"),
        }),
        callToAction({
          heading: "Collect your own study data?",
          text: "Dummy: shortened page for the case study.",
          action: pageLink(COLLECT.en),
        }),
      ],
      seo: seo(
        "Standardize and analyze healthcare data with Data2Evidence, built on the OMOP Common Data Model.",
      ),
    },
    {
      _id: D2E.de,
      _type: "productDetail",
      language: "de",
      name: "Data2Evidence",
      slug: slug("data2evidence"),
      summary:
        "Quelldaten in das OMOP Common Data Model überführen, analysieren und reproduzierbare Real-World-Evidenz erzeugen.",
      logo: image(d2eLogo, "Data2Evidence Logo"),
      sections: [
        hero({
          heading: "Data2Evidence: Von Quelldaten zur Evidenz",
          text: "Gesundheitsdaten in einem Arbeitsbereich standardisieren und analysieren, auf Basis des OMOP Common Data Model.",
          image: image(ecosystem, "Illustration eines interoperablen Forschungs-Ökosystems"),
        }),
        callToAction({
          heading: "Eigene Studiendaten erheben?",
          text: "Dummy: gekürzte Seite für die Fallstudie.",
          action: pageLink(COLLECT.de),
        }),
      ],
      seo: seo(
        "Gesundheitsdaten mit Data2Evidence standardisieren und analysieren, auf Basis des OMOP Common Data Model.",
      ),
    },
  ];

  // -- Job details (dummy) -------------------------------------------------------------------
  const job = (
    id: string,
    language: Lang,
    fields: {
      title: string;
      slug: string;
      department: string;
      location: string;
      employmentType: string;
      summary: string;
      description: object[];
    },
  ): Doc => ({
    _id: id,
    _type: "jobDetail",
    language,
    ...fields,
    slug: slug(fields.slug),
    applyUrl: JOBS_URL,
    country: /^singap/i.test(fields.location) ? "SG" : "DE",
    datePosted: "2026-12-01", // Dummy
  });

  const jobDetails: Doc[] = [
    job(JOB_FRONTEND.en, "en", {
      title: "Senior Frontend Engineer (Dummy)",
      slug: "senior-frontend-engineer",
      department: "Product Development & Engineering",
      location: "Berlin",
      employmentType: "fullTime",
      summary:
        "Dummy role: build the web interfaces of our research platforms with React and TypeScript.",
      description: [
        heading("What you will do"),
        bullet("Build the researcher workspace of ", productName(COLLECT.en)),
        bullet("Work closely with design, product and research teams"),
        heading("What you bring"),
        bullet("Several years of experience with React and TypeScript"),
        bullet("Care for accessibility and good user experience"),
      ],
    }),
    job(JOB_FRONTEND.de, "de", {
      title: "Senior Frontend Engineer (Dummy)",
      slug: "senior-frontend-engineer",
      department: "Produktentwicklung & Engineering",
      location: "Berlin",
      employmentType: "fullTime",
      summary:
        "Dummy-Stelle: Sie entwickeln die Web-Oberflächen unserer Forschungsplattformen mit React und TypeScript.",
      description: [
        heading("Ihre Aufgaben"),
        bullet("Sie entwickeln den Arbeitsbereich für Forschende in ", productName(COLLECT.de)),
        bullet("Sie arbeiten eng mit Design, Produkt und Forschung zusammen"),
        heading("Ihr Profil"),
        bullet("Mehrere Jahre Erfahrung mit React und TypeScript"),
        bullet("Ein Auge für Barrierefreiheit und gute Nutzererfahrung"),
      ],
    }),
    job(JOB_PM.en, "en", {
      title: "Product Manager, D4L Collect (Dummy)",
      slug: "product-manager",
      department: "Product Development & Engineering",
      location: "Potsdam",
      employmentType: "fullTime",
      summary: "Dummy role: shape the roadmap of D4L Collect together with research teams.",
      description: [
        heading("What you will do"),
        bullet("Own the roadmap of ", productName(COLLECT.en)),
        bullet("Talk to research teams and turn their needs into features"),
      ],
    }),
    job(JOB_PM.de, "de", {
      title: "Product Manager, D4L Collect (Dummy)",
      slug: "product-manager",
      department: "Produktentwicklung & Engineering",
      location: "Potsdam",
      employmentType: "fullTime",
      summary:
        "Dummy-Stelle: Sie gestalten die Roadmap von D4L Collect gemeinsam mit Forschungsteams.",
      description: [
        heading("Ihre Aufgaben"),
        bullet("Sie verantworten die Roadmap von ", productName(COLLECT.de)),
        bullet("Sie sprechen mit Forschungsteams und machen aus ihren Bedürfnissen Funktionen"),
      ],
    }),
    job(JOB_COMMS.en, "en", {
      title: "Communications Manager (Dummy)",
      slug: "communications-manager",
      department: "Communications & Marketing",
      location: "Singapore",
      employmentType: "partTime",
      summary: "Dummy role: tell the story of our nonprofit work across the Asia region.",
      description: [
        heading("What you will do"),
        bullet("Plan and write content for our website and social channels"),
      ],
    }),
    job(JOB_COMMS.de, "de", {
      title: "Communications Manager (Dummy)",
      slug: "communications-manager",
      department: "Kommunikation & Marketing",
      location: "Singapur",
      employmentType: "partTime",
      summary: "Dummy-Stelle: Sie erzählen die Geschichte unserer gemeinnützigen Arbeit in Asien.",
      description: [
        heading("Ihre Aufgaben"),
        bullet("Sie planen und schreiben Inhalte für Website und soziale Kanäle"),
      ],
    }),
  ];

  // -- Site Settings -------------------------------------------------------------------------
  const aboutLine = (language: Lang, value: string) => ({
    _key: key(),
    _type: "internationalizedArrayTextValue",
    language,
    value,
  });
  const navItems = (ids: string[]) => ids.map((id) => ({...ref(id), _key: key()}));

  const settings: Doc = {
    _id: "siteSettings",
    _type: "siteSettings",
    organisationName: "Data4Life",
    about: [
      aboutLine(
        "en",
        "Data4Life is a nonprofit digital health organisation, funded by the Hasso Plattner Foundation, developing open-source software for clinical research.",
      ),
      aboutLine(
        "de",
        "Data4Life ist eine gemeinnützige Digital-Health-Organisation, gefördert von der Hasso Plattner Foundation, die Open-Source-Software für die klinische Forschung entwickelt.",
      ),
    ],
    primaryColor: {_type: "simplerColor", label: "Data4Life blue (placeholder)", value: "#1F4E8C"},
    logo: image(siteLogo, "Data4Life logo (placeholder)"),
    favicon: {_type: "image", asset: ref(favicon)},
    // Public profiles: LinkedIn is linked from data4life.care, GitHub hosts their open source
    socialProfiles: [
      "https://www.linkedin.com/company/data4life",
      "https://github.com/d4l-data4life",
    ],
    // English pages; each language shows its own version
    headerNavigation: navItems([PRODUCTS.en, COLLECT.en, ABOUT.en, JOBS.en]),
    footerNavigation: navItems([ABOUT.en, JOBS.en]),
  };

  return [
    ...home,
    ...about,
    ...products,
    ...jobs,
    ...productDetails,
    ...jobDetails,
    settings,
    translationMetadata("translation-home", "home", HOME),
    translationMetadata("translation-about", "aboutPage", ABOUT),
    translationMetadata("translation-products", "productsPage", PRODUCTS),
    translationMetadata("translation-jobs", "jobsPage", JOBS),
    translationMetadata("translation-collect", "productDetail", COLLECT),
    translationMetadata("translation-data2evidence", "productDetail", D2E),
    translationMetadata("translation-job-frontend", "jobDetail", JOB_FRONTEND),
    translationMetadata("translation-job-product-manager", "jobDetail", JOB_PM),
    translationMetadata("translation-job-communications", "jobDetail", JOB_COMMS),
    // Old URLs on data4life.care → new pages. The homepages (/en/, /de/) keep their path;
    // proxy.ts drops the trailing slash.
    redirect("redirect-old-collect-en", "/en/our-solutions/d4l-collect", COLLECT.en),
    redirect("redirect-old-collect-de", "/de/unsere-loesungen/d4l-collect", COLLECT.de),
    redirect("redirect-old-about-en", "/en/about-us", ABOUT.en),
    redirect("redirect-old-about-de", "/de/ueber-uns", ABOUT.de),
    redirect("redirect-old-jobs-en", "/en/jobs", JOBS.en),
    redirect("redirect-old-jobs-de", "/de/jobs", JOBS.de),
  ];
}

/** --reset: auto-created redirects, documents of removed types and their translation links. */
async function findLeftovers(): Promise<string[]> {
  return client.fetch(
    `*[
      (_type == "redirect" && autoCreated == true) ||
      _type in $removedTypes ||
      (_type == "translation.metadata" && count(schemaTypes[@ in $removedTypes]) > 0)
    ]._id`,
    {removedTypes},
  );
}

async function main() {
  const documents = await buildDocuments();

  // 1. Write the seeded documents. In reset mode this also replaces every reference to
  //    the old documents (redirects, navigation), so step 2 can delete them.
  const write = client.transaction();
  for (const document of documents) {
    if (reset) {
      write.createOrReplace(document);
      // Drop unpublished edits, so the Studio shows the seeded version
      write.delete(`drafts.${document._id}`);
    } else {
      write.createIfNotExists(document);
    }
  }
  const written = await write.commit();
  console.log(
    reset
      ? `Reset ${documents.length} documents to the seeded content.`
      : `Seeded ${documents.length} documents (existing ones left untouched).`,
    written.transactionId,
  );

  if (!reset) return;

  // 2. Remove leftovers
  const leftovers: string[] = await findLeftovers();
  if (leftovers.length === 0) return;
  const cleanup = client.transaction();
  leftovers.forEach((id) => cleanup.delete(id));
  await cleanup.commit();
  console.log(`Deleted ${leftovers.length} leftover document(s):`, leftovers.join(", "));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

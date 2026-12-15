/**
 * Seeds the content as it is *before* the rebrand: product "D4L Collect", the four pages
 * in English and German, jobs, Site Settings and the redirects from the old URLs.
 * Text is shortened from the public data4life.care site. Anything invented is marked "Dummy".
 * Images and logos are generated placeholders.
 *
 * Run (needs a token with write access: SANITY_WRITE_TOKEN, or SANITY_STUDIO_TOKEN):
 *   npx sanity exec scripts/seed.ts             create what is missing, never overwrite
 *   npx sanity exec scripts/seed.ts -- --reset  restore everything (e.g. before a demo):
 *                                                overwrites seeded documents, renames the
 *                                                product back to "D4L Collect" and removes
 *                                                automatically created redirects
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
});

const reset = process.argv.includes("--reset");

// ---------------------------------------------------------------------------------------------
// Helpers

type Doc = {_id: string; _type: string; [key: string]: unknown};

const key = () => randomUUID().slice(0, 12);
const ref = (id: string) => ({_type: "reference", _ref: id});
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
const productCards = (fields: {heading?: string; intro?: string; cards: object[]}) => ({
  _type: "productCards",
  _key: key(),
  ...fields,
});
const productCard = (productId: string, description: string) => ({
  _type: "productCard",
  _key: key(),
  product: ref(productId),
  description,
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
const translationMetadata = (id: string, schemaType: string, docs: Record<string, string>) => ({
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

async function uploadSvg(svg: string, filename: string) {
  const asset = await client.assets.upload("image", Buffer.from(svg), {filename});
  return asset._id;
}

// ---------------------------------------------------------------------------------------------
// IDs

const PRODUCT = "product-collect";
const PRODUCT_D2E = "product-data2evidence";
const HOME_EN = "page-home-en";
const HOME_DE = "page-home-de";
const COLLECT_EN = "page-collect-en";
const COLLECT_DE = "page-collect-de";
const ABOUT_EN = "page-about-en";
const ABOUT_DE = "page-about-de";
const CAREERS_EN = "page-careers-en";
const CAREERS_DE = "page-careers-de";

const ABOUT_URL = "https://www.data4life.care/en/about-us/";
const JOBS_URL = "https://www.data4life.care/en/jobs/";

// ---------------------------------------------------------------------------------------------
// Documents

async function buildDocuments(): Promise<Doc[]> {
  const [siteLogo, collectLogo, d2eLogo, ecosystem, studySetup, participantApp, team, workplace] =
    await Promise.all([
      uploadSvg(siteLogoSvg, "data4life-logo-placeholder.svg"),
      uploadSvg(productLogoSvg("#1F4E8C"), "product-collect-logo-placeholder.svg"),
      uploadSvg(productLogoSvg("#2E7D6B"), "product-data2evidence-logo-placeholder.svg"),
      uploadSvg(placeholderSvg("Interoperable research ecosystem"), "ecosystem-placeholder.svg"),
      uploadSvg(placeholderSvg("Study setup in the web app"), "study-setup-placeholder.svg"),
      uploadSvg(placeholderSvg("Participant mobile app"), "participant-app-placeholder.svg"),
      uploadSvg(placeholderSvg("Our team"), "team-placeholder.svg"),
      uploadSvg(placeholderSvg("Working at Data4Life"), "workplace-placeholder.svg"),
    ]);

  const aboutStats = (language: "en" | "de") =>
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

  const products: Doc[] = [
    {
      _id: PRODUCT,
      _type: "product",
      name: "D4L Collect",
      tokenKey: "collect",
      slug: {_type: "slug", current: "d4l-collect"},
      logo: image(collectLogo, "{product:collect} logo"),
    },
    {
      _id: PRODUCT_D2E,
      _type: "product",
      name: "Data2Evidence",
      tokenKey: "data2evidence",
      slug: {_type: "slug", current: "data2evidence"},
      logo: image(d2eLogo, "{product:data2evidence} logo"),
    },
  ];

  const pages: Doc[] = [
    // -- Homepage ------------------------------------------------------------------------------
    {
      _id: HOME_EN,
      _type: "page",
      language: "en",
      pageType: "home",
      title: "Home",
      sections: [
        hero({
          heading: "Clinical Research Software Built on Open Standards",
          text: "Developing open-source infrastructure for collecting, standardizing, and analyzing health data.",
          image: image(ecosystem, "Illustration of an interoperable research ecosystem"),
          // No labels: the buttons show the pages' titles (the product page's is the product name)
          actions: [pageLink(COLLECT_EN), pageLink(ABOUT_EN)],
        }),
        productCards({
          heading: "One interoperable ecosystem for real-world evidence generation",
          cards: [
            productCard(
              PRODUCT,
              "Design and conduct clinical or epidemiological studies through a secure researcher workspace and participant mobile application.",
            ),
            productCard(
              PRODUCT_D2E,
              "Transform source data into the OMOP Common Data Model, run analyses, and generate reproducible real-world evidence in one workspace.",
            ),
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
          image: image(participantApp, "{product:collect} participant app (placeholder image)"),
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
      seo: {
        _type: "seo",
        seoDescription:
          "Data4Life develops open-source software for collecting, standardizing, and analyzing health data.",
      },
    },
    {
      _id: HOME_DE,
      _type: "page",
      language: "de",
      pageType: "home",
      title: "Startseite",
      sections: [
        hero({
          heading: "Software für klinische Forschung auf Basis offener Standards",
          text: "Wir entwickeln Open-Source-Infrastruktur, um Gesundheitsdaten zu erheben, zu standardisieren und zu analysieren.",
          image: image(ecosystem, "Illustration eines interoperablen Forschungs-Ökosystems"),
          actions: [pageLink(COLLECT_DE), pageLink(ABOUT_DE)],
        }),
        productCards({
          heading: "Ein interoperables Ökosystem für Real-World-Evidenz",
          cards: [
            productCard(
              PRODUCT,
              "Planen und führen Sie klinische oder epidemiologische Studien mit einem sicheren Arbeitsbereich für Forschende und einer App für Teilnehmende durch.",
            ),
            productCard(
              PRODUCT_D2E,
              "Überführen Sie Quelldaten in das OMOP Common Data Model, führen Sie Analysen durch und erzeugen Sie reproduzierbare Real-World-Evidenz.",
            ),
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
          image: image(participantApp, "{product:collect} App für Teilnehmende (Platzhalterbild)"),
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
      seo: {
        _type: "seo",
        seoDescription:
          "Data4Life entwickelt Open-Source-Software, um Gesundheitsdaten zu erheben, zu standardisieren und zu analysieren.",
      },
    },

    // -- Product page --------------------------------------------------------------------------
    {
      _id: COLLECT_EN,
      _type: "page",
      language: "en",
      pageType: "product",
      product: ref(PRODUCT),
      sections: [
        hero({
          heading: "{product:collect}: Your Study. Your Participants. One Platform.",
          text: "{product:collect} lets you simultaneously collect multimodal patient-reported and sensor data and integrates it seamlessly into a unified dataset.",
          image: image(
            studySetup,
            "{product:collect} study setup in the web app (placeholder image)",
          ),
        }),
        textWithImage({
          heading: "Set up and manage your studies in our web app",
          body: [
            block("With ", productName(PRODUCT), ", research teams can:"),
            bullet("Set up an entire study within minutes using a no-coding configuration wizard"),
            bullet("Keep track of participation and explore point-in-time data"),
            bullet("Download study data for further analysis or access it at any time"),
          ],
          image: image(
            studySetup,
            "{product:collect} study setup in the web app (placeholder image)",
          ),
        }),
        textWithImage({
          heading: "Your study participants collect data in a mobile app",
          body: [
            bullet("Manage study participation by interacting with a single app"),
            bullet("Simplify device connection with a step-by-step guide"),
            bullet("Engage participants with configurable notifications and in-app messages"),
          ],
          image: image(participantApp, "{product:collect} participant app (placeholder image)"),
          imagePlacement: "start",
        }),
        callToAction({
          heading: "Want to run your next study with {product:collect}?",
          text: "Dummy: a contact form is not part of this case study.",
          action: pageLink(ABOUT_EN, "Learn more about Data4Life"),
        }),
      ],
      seo: {
        _type: "seo",
        seoTitle: "{product:collect} | Data4Life",
        seoDescription:
          "Easily collect data from sensors and wearable devices in your digital health studies with {product:collect}.",
      },
    },
    {
      _id: COLLECT_DE,
      _type: "page",
      language: "de",
      pageType: "product",
      product: ref(PRODUCT),
      sections: [
        hero({
          heading: "{product:collect}: Ihre Studie. Ihre Teilnehmenden. Eine Plattform.",
          text: "Mit {product:collect} erheben Sie gleichzeitig multimodale Patienten- und Sensordaten und führen sie in einem einheitlichen Datensatz zusammen.",
          image: image(
            studySetup,
            "Studien-Setup in der {product:collect} Web-App (Platzhalterbild)",
          ),
        }),
        textWithImage({
          heading: "Studien in unserer Web-App aufsetzen und verwalten",
          body: [
            block("Mit ", productName(PRODUCT), " können Forschungsteams:"),
            bullet("Eine ganze Studie in wenigen Minuten ohne Programmierung einrichten"),
            bullet("Die Teilnahme verfolgen und aktuelle Daten auswerten"),
            bullet("Studiendaten jederzeit für weitere Analysen herunterladen"),
          ],
          image: image(
            studySetup,
            "Studien-Setup in der {product:collect} Web-App (Platzhalterbild)",
          ),
        }),
        callToAction({
          heading: "Ihre nächste Studie mit {product:collect}?",
          text: "Dummy: Ein Kontaktformular ist nicht Teil dieser Fallstudie.",
          action: pageLink(ABOUT_DE, "Mehr über Data4Life"),
        }),
      ],
      seo: {
        _type: "seo",
        seoTitle: "{product:collect} | Data4Life",
        seoDescription:
          "Erheben Sie mit {product:collect} einfach Daten aus Sensoren und Wearables in Ihren digitalen Gesundheitsstudien.",
      },
    },

    // -- About us ------------------------------------------------------------------------------
    {
      _id: ABOUT_EN,
      _type: "page",
      language: "en",
      pageType: "standard",
      title: "About us",
      slug: {_type: "slug", current: "about"},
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
              productName(PRODUCT),
              " and ",
              productName(PRODUCT_D2E),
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
        productCards({
          heading: "Our solutions",
          cards: [
            productCard(
              PRODUCT,
              "Collect multimodal patient-reported and sensor data in one platform.",
            ),
            productCard(
              PRODUCT_D2E,
              "Standardize and analyze healthcare data in one integrated workspace.",
            ),
          ],
        }),
        callToAction({
          heading: "Join our team",
          text: "One vision, one team and a single clear mission to make a difference together.",
          action: pageLink(CAREERS_EN),
        }),
      ],
      seo: {
        _type: "seo",
        seoDescription:
          "Data4Life is a nonprofit digital health organization in Potsdam, Berlin and Singapore, supported by the Hasso Plattner Foundation.",
      },
    },
    {
      _id: ABOUT_DE,
      _type: "page",
      language: "de",
      pageType: "standard",
      title: "Über uns",
      slug: {_type: "slug", current: "unternehmen"},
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
              productName(PRODUCT),
              " und ",
              productName(PRODUCT_D2E),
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
          action: pageLink(CAREERS_DE),
        }),
      ],
      seo: {
        _type: "seo",
        seoDescription:
          "Data4Life ist eine gemeinnützige Digital-Health-Organisation in Potsdam, Berlin und Singapur, gefördert von der Hasso Plattner Foundation.",
      },
    },

    // -- Careers -------------------------------------------------------------------------------
    {
      _id: CAREERS_EN,
      _type: "page",
      language: "en",
      pageType: "standard",
      title: "Careers",
      slug: {_type: "slug", current: "careers"},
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
        callToAction({
          heading: "Want to know more about us first?",
          action: pageLink(ABOUT_EN),
        }),
      ],
      seo: {
        _type: "seo",
        seoDescription: "Join Data4Life in Berlin, Potsdam or Singapore.",
      },
    },
    {
      _id: CAREERS_DE,
      _type: "page",
      language: "de",
      pageType: "standard",
      title: "Karriere",
      slug: {_type: "slug", current: "karriere"},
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
          action: pageLink(ABOUT_DE),
        }),
      ],
      seo: {
        _type: "seo",
        seoDescription: "Arbeiten bei Data4Life in Berlin, Potsdam oder Singapur.",
      },
    },
  ];

  // -- Jobs (dummy) --------------------------------------------------------------------------
  const jobs: Doc[] = [
    {
      _id: "job-frontend-en",
      _type: "job",
      language: "en",
      title: "Senior Frontend Engineer (Dummy)",
      department: "Product Development & Engineering",
      location: "Berlin",
      employmentType: "fullTime",
      summary:
        "Dummy role: build the web interfaces of our research platforms with React and TypeScript.",
      applyUrl: JOBS_URL,
    },
    {
      _id: "job-frontend-de",
      _type: "job",
      language: "de",
      title: "Senior Frontend Engineer (Dummy)",
      department: "Produktentwicklung & Engineering",
      location: "Berlin",
      employmentType: "fullTime",
      summary:
        "Dummy-Stelle: Sie entwickeln die Web-Oberflächen unserer Forschungsplattformen mit React und TypeScript.",
      applyUrl: JOBS_URL,
    },
    {
      _id: "job-product-manager-en",
      _type: "job",
      language: "en",
      title: "Product Manager, {product:collect} (Dummy)",
      department: "Product Development & Engineering",
      location: "Potsdam",
      employmentType: "fullTime",
      summary: "Dummy role: shape the roadmap of {product:collect} together with research teams.",
      applyUrl: JOBS_URL,
    },
    {
      _id: "job-product-manager-de",
      _type: "job",
      language: "de",
      title: "Product Manager, {product:collect} (Dummy)",
      department: "Produktentwicklung & Engineering",
      location: "Potsdam",
      employmentType: "fullTime",
      summary:
        "Dummy-Stelle: Sie gestalten die Roadmap von {product:collect} gemeinsam mit Forschungsteams.",
      applyUrl: JOBS_URL,
    },
    {
      _id: "job-communications-en",
      _type: "job",
      language: "en",
      title: "Communications Manager (Dummy)",
      department: "Communications & Marketing",
      location: "Singapore",
      employmentType: "partTime",
      summary: "Dummy role: tell the story of our nonprofit work across the Asia region.",
      applyUrl: JOBS_URL,
    },
    {
      _id: "job-communications-de",
      _type: "job",
      language: "de",
      title: "Communications Manager (Dummy)",
      department: "Kommunikation & Marketing",
      location: "Singapur",
      employmentType: "partTime",
      summary: "Dummy-Stelle: Sie erzählen die Geschichte unserer gemeinnützigen Arbeit in Asien.",
      applyUrl: JOBS_URL,
    },
  ];

  const about = (language: string, value: string) => ({
    _key: key(),
    _type: "internationalizedArrayTextValue",
    language,
    value,
  });

  const settings: Doc = {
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
    logo: image(siteLogo, "Data4Life logo (placeholder)"),
    // English pages; each language shows its own translation
    headerNavigation: [COLLECT_EN, ABOUT_EN, CAREERS_EN].map((id) => ({...ref(id), _key: key()})),
    footerNavigation: [ABOUT_EN, CAREERS_EN].map((id) => ({...ref(id), _key: key()})),
  };

  return [
    ...products,
    ...pages,
    ...jobs,
    settings,
    translationMetadata("translation-home", "page", {en: HOME_EN, de: HOME_DE}),
    translationMetadata("translation-collect", "page", {en: COLLECT_EN, de: COLLECT_DE}),
    translationMetadata("translation-about", "page", {en: ABOUT_EN, de: ABOUT_DE}),
    translationMetadata("translation-careers", "page", {en: CAREERS_EN, de: CAREERS_DE}),
    translationMetadata("translation-job-frontend", "job", {
      en: "job-frontend-en",
      de: "job-frontend-de",
    }),
    translationMetadata("translation-job-product-manager", "job", {
      en: "job-product-manager-en",
      de: "job-product-manager-de",
    }),
    translationMetadata("translation-job-communications", "job", {
      en: "job-communications-en",
      de: "job-communications-de",
    }),
    // Old URLs on data4life.care → new pages. The homepages (/en/, /de/) keep their path;
    // proxy.ts drops the trailing slash.
    redirect("redirect-old-collect-en", "/en/our-solutions/d4l-collect", COLLECT_EN),
    redirect("redirect-old-collect-de", "/de/unsere-loesungen/d4l-collect", COLLECT_DE),
    redirect("redirect-old-about-en", "/en/about-us", ABOUT_EN),
    redirect("redirect-old-about-de", "/de/ueber-uns", ABOUT_DE),
    redirect("redirect-old-jobs-en", "/en/jobs", CAREERS_EN),
    redirect("redirect-old-jobs-de", "/de/jobs", CAREERS_DE),
  ];
}

async function main() {
  const documents = await buildDocuments();
  const transaction = client.transaction();

  for (const document of documents) {
    if (reset) {
      transaction.createOrReplace(document);
      // Drop unpublished edits, so the Studio shows the seeded version
      transaction.delete(`drafts.${document._id}`);
    } else {
      transaction.createIfNotExists(document);
    }
  }

  if (reset) {
    const autoRedirects = await client.fetch<string[]>(
      `*[_type == "redirect" && autoCreated == true]._id`,
    );
    autoRedirects.forEach((id: string) => transaction.delete(id));
    console.log(`Removing ${autoRedirects.length} automatically created redirect(s).`);
  }

  const result = await transaction.commit();
  console.log(
    reset
      ? `Reset ${documents.length} documents to the seeded content.`
      : `Seeded ${documents.length} documents (existing ones left untouched).`,
    result.transactionId,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

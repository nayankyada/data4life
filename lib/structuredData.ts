/**
 * Structured data (JSON-LD, schema.org) for search engines, built from Sanity content.
 * Homepage: Organization + WebSite. Product pages: SoftwareApplication. Job pages: JobPosting
 * (Google's job search). Product and job pages: BreadcrumbList.
 */
import {stegaClean} from "next-sanity";
import type {Settings} from "@/sanity/lib/settings";
import {urlForImage} from "@/sanity/lib/image";
import {getPagePath, type PageRef} from "./links";
import {absoluteUrl, siteUrl} from "./site";

type ImageSource = Parameters<typeof urlForImage>[0];
type JsonLd = Record<string, unknown>;

const organisationId = `${siteUrl}/#organization`;

const imageUrl = (image: unknown, width: number) =>
  (image as {asset?: unknown} | null)?.asset
    ? urlForImage(image as ImageSource)
        .width(width)
        .format("png")
        .url()
    : undefined;

/** Text of rich text blocks, one paragraph per block. */
function plainText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((block: {children?: {text?: string}[]}) =>
      (block.children ?? []).map((child) => child.text ?? "").join(""),
    )
    .filter(Boolean)
    .join("\n\n");
}

function organisation(settings: Settings | null): JsonLd {
  const profiles = (settings?.socialProfiles ?? []).map((url) => stegaClean(url));
  return {
    "@type": "Organization",
    "@id": organisationId,
    name: stegaClean(settings?.organisationName) || "Data4Life",
    url: siteUrl,
    logo: imageUrl(settings?.logo, 512),
    description: stegaClean(settings?.about) || undefined,
    sameAs: profiles.length > 0 ? profiles : undefined,
  };
}

export function homeStructuredData(settings: Settings | null, language: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organisation(settings),
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: stegaClean(settings?.organisationName) || "Data4Life",
        inLanguage: language,
        publisher: {"@id": organisationId},
      },
    ],
  };
}

/** Home → overview page → this page. */
function breadcrumbs(language: string, homeTitle: string, trail: (PageRef | null)[]): JsonLd {
  const items = [{name: homeTitle, path: `/${language}`}];
  for (const page of trail) {
    const path = getPagePath(page);
    if (page && path) items.push({name: stegaClean(page.title) ?? "", path});
  }
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

type ProductData = PageRef & {summary?: string | null; logo?: unknown; parent?: PageRef | null};

export function productStructuredData(product: ProductData, settings: Settings | null): JsonLd {
  const language = stegaClean(product.language) ?? "en";
  const path = getPagePath(product);
  const name = stegaClean(settings?.organisationName) || "Data4Life";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: stegaClean(product.title),
        description: stegaClean(product.summary) || undefined,
        url: path ? absoluteUrl(path) : undefined,
        image: imageUrl(product.logo, 512),
        applicationCategory: "HealthApplication",
        inLanguage: language,
        publisher: organisation(settings),
      },
      breadcrumbs(language, name, [product.parent ?? null, product]),
    ],
  };
}

type JobData = PageRef & {
  summary?: string | null;
  description?: unknown;
  location?: string | null;
  country?: string | null;
  employmentType?: string | null;
  datePosted?: string | null;
  validThrough?: string | null;
  applyUrl?: string | null;
  parent?: PageRef | null;
};

const employmentTypes: Record<string, string> = {
  fullTime: "FULL_TIME",
  partTime: "PART_TIME",
  workingStudent: "PART_TIME",
  internship: "INTERN",
};

export function jobStructuredData(job: JobData, settings: Settings | null): JsonLd {
  const language = stegaClean(job.language) ?? "en";
  const location = stegaClean(job.location);
  const isRemote = location?.toLowerCase() === "remote";
  const country = stegaClean(job.country) || "DE";
  const countryNames: Record<string, string> = {DE: "Germany", SG: "Singapore"};
  const description = [stegaClean(job.summary), stegaClean(plainText(job.description))]
    .filter(Boolean)
    .join("\n\n");
  const name = stegaClean(settings?.organisationName) || "Data4Life";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "JobPosting",
        title: stegaClean(job.title),
        description,
        datePosted: stegaClean(job.datePosted) || undefined,
        validThrough: stegaClean(job.validThrough) || undefined,
        employmentType: employmentTypes[stegaClean(job.employmentType) ?? ""] ?? undefined,
        hiringOrganization: organisation(settings),
        ...(isRemote
          ? {
              jobLocationType: "TELECOMMUTE",
              applicantLocationRequirements: {
                "@type": "Country",
                name: countryNames[country] ?? country,
              },
            }
          : {
              jobLocation: {
                "@type": "Place",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: location,
                  addressCountry: country,
                },
              },
            }),
        url: getPagePath(job) ? absoluteUrl(getPagePath(job)!) : undefined,
        inLanguage: language,
      },
      breadcrumbs(language, name, [job.parent ?? null, job]),
    ],
  };
}

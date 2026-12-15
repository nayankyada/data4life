import {defineQuery} from "next-sanity";

/**
 * What any link to a page needs: enough to build its URL (lib/paths.ts) and its label.
 * Only product and job pages have a slug; product pages are titled by the product name.
 */
const pageRef = /* groq */ `
  _id,
  _type,
  language,
  "title": select(_type == "productDetail" => name, title),
  "slug": slug.current
`;

/** Every language version of the current document (itself included), from translation.metadata. */
const translationsField = /* groq */ `
  "translations": *[_type == "translation.metadata" && references(^._id)][0]
    .translations[].value->{${pageRef}, "hidden": seo.noIndex == true}
`;

const linkFields = /* groq */ `
  _key,
  linkType,
  label,
  url,
  openInNewTab,
  "page": page->{${pageRef}}
`;

/** Rich text with inline product names resolved to the product's current name. */
const richTextFields = /* groq */ `
  ...,
  children[]{
    ...,
    _type == "productName" => {"name": product->name}
  }
`;

const productCardFields = /* groq */ `
  ${pageRef},
  logo
`;

const sectionFields = /* groq */ `
  sections[]{
    ...,
    _type == "hero" => {
      actions[]{${linkFields}}
    },
    _type == "callToAction" => {
      action{${linkFields}}
    },
    _type == "textWithImage" => {
      body[]{${richTextFields}}
    },
    _type == "productCards" => {
      "cards": select(
        count(cards) > 0 => cards[]{
          _key,
          "description": coalesce(description, product->summary),
          "product": product->{${productCardFields}}
        },
        *[_type == "productDetail" && language == $language] | order(name asc){
          "_key": _id,
          "description": summary,
          "product": {${productCardFields}}
        }
      )
    },
    _type == "jobList" => {
      "jobs": *[_type == "jobDetail" && language == $language] | order(title asc){
        ${pageRef},
        department,
        location,
        employmentType,
        summary
      }
    }
  }
`;

const pageFields = /* groq */ `
  ${pageRef},
  seo,
  ${sectionFields},
  ${translationsField}
`;

export const homePageQuery = defineQuery(`
  *[_type == "home" && language == $language][0]{${pageFields}}
`);

/** One per language; URL segments are fixed in lib/paths.ts. */
export const aboutPageQuery = defineQuery(`
  *[_type == "aboutPage" && language == $language][0]{${pageFields}}
`);

export const productsPageQuery = defineQuery(`
  *[_type == "productsPage" && language == $language][0]{${pageFields}}
`);

export const jobsPageQuery = defineQuery(`
  *[_type == "jobsPage" && language == $language][0]{${pageFields}}
`);

export const productDetailQuery = defineQuery(`
  *[_type == "productDetail" && language == $language && slug.current == $slug][0]{
    ${pageFields},
    summary,
    logo,
    "parent": *[_type == "productsPage" && language == $language][0]{${pageRef}}
  }
`);

export const jobDetailQuery = defineQuery(`
  *[_type == "jobDetail" && language == $language && slug.current == $slug][0]{
    ${pageFields},
    department,
    location,
    employmentType,
    summary,
    applyUrl,
    country,
    datePosted,
    validThrough,
    description[]{${richTextFields}},
    "parent": *[_type == "jobsPage" && language == $language][0]{${pageRef}}
  }
`);

/** Published product / job slugs in $language: pre-built by generateStaticParams. */
export const productSlugsQuery = defineQuery(`
  *[_type == "productDetail" && language == $language && defined(slug.current)].slug.current
`);

export const jobSlugsQuery = defineQuery(`
  *[_type == "jobDetail" && language == $language && defined(slug.current)].slug.current
`);

/** A navigation item: the referenced page (any language) with all its language versions. */
const navItemFields = /* groq */ `
  _key,
  "page": @->{
    ${pageRef},
    ${translationsField}
  }
`;

/** Brand basics + navigation, stored once in Site Settings. */
export const settingsQuery = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    organisationName,
    "about": about[language == $language][0].value,
    "primaryColor": primaryColor.value,
    logo,
    favicon,
    defaultSeoImage,
    "defaultSeoDescription": defaultSeoDescription[language == $language][0].value,
    socialProfiles,
    twitterHandle,
    headerNavigation[]{${navItemFields}},
    footerNavigation[]{${navItemFields}}
  }
`);

/** Every published page for the sitemap, except pages hidden from search engines. */
export const sitemapQuery = defineQuery(`
  *[_type in $types && defined(language) && seo.noIndex != true]{
    ${pageRef},
    _updatedAt,
    ${translationsField}
  }
`);

/** All redirects, with the target page's current URL fields (it follows slug changes). */
export const redirectsQuery = defineQuery(`
  *[_type == "redirect" && defined(source)]{
    source,
    statusCode,
    destinationType,
    externalUrl,
    "page": destination->{${pageRef}}
  }
`);

export const videoProjection = /* groq */ `{
  ...,
  muxVideo {
    ...,
    asset->{
      playbackId
    }
  }
}`;

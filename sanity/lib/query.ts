import {defineQuery} from "next-sanity";

/**
 * What any link to a page needs: enough to build its URL and its label.
 * Detail pages carry the slug of their listing page (Products / Jobs) in the same language,
 * so their URL follows when that slug changes. Product pages are titled by the product name.
 */
const pageRef = /* groq */ `
  _id,
  _type,
  language,
  "title": select(_type == "productDetail" => name, title),
  "slug": slug.current,
  "parentSlug": select(
    _type == "productDetail" => *[_type == "productsPage" && language == ^.language][0].slug.current,
    _type == "jobDetail" => *[_type == "jobsPage" && language == ^.language][0].slug.current
  )
`;

/** Every language version of the current document (itself included), from translation.metadata. */
const translationsField = /* groq */ `
  "translations": *[_type == "translation.metadata" && references(^._id)][0]
    .translations[].value->{${pageRef}}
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

/** /{language}/{slug}: About us, Products or Jobs, found by the slug managed in Sanity. */
export const topLevelPageQuery = defineQuery(`
  *[
    _type in ["aboutPage", "productsPage", "jobsPage"] &&
    language == $language &&
    slug.current == $slug
  ][0]{${pageFields}}
`);

/** /{language}/{parent}/{slug}: a product or job page under its listing page's slug. */
export const detailPageQuery = defineQuery(`
  *[
    language == $language &&
    slug.current == $slug &&
    (
      (_type == "productDetail" && *[_type == "productsPage" && language == $language][0].slug.current == $parent) ||
      (_type == "jobDetail" && *[_type == "jobsPage" && language == $language][0].slug.current == $parent)
    )
  ][0]{
    ${pageFields},
    _type == "productDetail" => {summary, logo},
    _type == "jobDetail" => {
      department,
      location,
      employmentType,
      summary,
      applyUrl,
      description[]{${richTextFields}}
    }
  }
`);

/** Token key and current name of every product in $language, for {product:key} replacement. */
export const productTokensQuery = defineQuery(`
  *[_type == "productDetail" && language == $language && defined(tokenKey) && defined(name)]{
    tokenKey,
    name
  }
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
    defaultSeoImage,
    headerNavigation[]{${navItemFields}},
    footerNavigation[]{${navItemFields}}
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

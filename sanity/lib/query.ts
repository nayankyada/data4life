import {defineQuery} from "next-sanity";

/** What any link to a page needs: enough to build its URL and its label. */
const pageRef = /* groq */ `
  _id,
  language,
  pageType,
  title,
  "slug": slug.current,
  "productName": product->name,
  "productSlug": product->slug.current
`;

const linkFields = /* groq */ `
  _key,
  linkType,
  label,
  url,
  openInNewTab,
  "page": page->{${pageRef}}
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
      body[]{
        ...,
        children[]{
          ...,
          _type == "productName" => {"name": product->name}
        }
      }
    },
    _type == "productCards" => {
      cards[]{
        _key,
        description,
        "product": product->{_id, name, logo},
        "page": *[
          _type == "page" &&
          pageType == "product" &&
          language == $language &&
          product._ref == ^.product._ref
        ][0]{${pageRef}}
      }
    },
    _type == "jobList" => {
      "jobs": *[_type == "job" && language == $language] | order(title asc){
        _id,
        title,
        department,
        location,
        employmentType,
        summary,
        applyUrl
      }
    }
  }
`;

const pageFields = /* groq */ `
  ${pageRef},
  seo,
  ${sectionFields},
  "translations": *[_type == "translation.metadata" && references(^._id)][0]
    .translations[].value->{${pageRef}}
`;

export const homePageQuery = defineQuery(`
  *[_type == "page" && pageType == "home" && language == $language][0]{${pageFields}}
`);

export const standardPageQuery = defineQuery(`
  *[_type == "page" && pageType == "standard" && language == $language && slug.current == $slug][0]{${pageFields}}
`);

export const productPageQuery = defineQuery(`
  *[_type == "page" && pageType == "product" && language == $language && product->slug.current == $slug][0]{${pageFields}}
`);

/** Every product's token key and current name, for {product:key} replacement. */
export const productTokensQuery = defineQuery(`
  *[_type == "product" && defined(tokenKey) && defined(name)]{tokenKey, name}
`);

/**
 * A navigation item: the referenced page, plus its translation in $language
 * (nav items can point at any language's version of a page).
 */
const navItemFields = /* groq */ `
  _key,
  "page": @->{${pageRef}},
  "translation": *[_type == "translation.metadata" && references(^._ref)][0]
    .translations[language == $language][0].value->{${pageRef}}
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
    "page": destination->{
      language,
      pageType,
      "slug": slug.current,
      "productSlug": product->slug.current
    }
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

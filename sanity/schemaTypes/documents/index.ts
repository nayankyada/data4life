import {siteSettings} from "./siteSettings";
import {aboutPage, home, jobsPage, productsPage} from "./fixedPages";
import {productDetail} from "./productDetail";
import {jobDetail} from "./jobDetail";
import {redirect} from "./redirect";

export const singletons = [siteSettings];
/** Once per language (validated), see lib/pageTypes.ts. */
export const fixedPages = [home, aboutPage, productsPage, jobsPage];
export const multiTypes = [productDetail, jobDetail, redirect];
export const documents = [...singletons, ...fixedPages, ...multiTypes];

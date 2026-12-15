import {siteSettings} from "./siteSettings";
import {page} from "./page";
import {product} from "./product";
import {job} from "./job";
import {redirect} from "./redirect";

export const singletons = [siteSettings];
export const multiTypes = [page, product, job, redirect];
export const documents = [...singletons, ...multiTypes];

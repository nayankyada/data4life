import {createClient} from "next-sanity";

import {apiVersion, dataset, projectId, studioBasePath} from "@/sanity/env";
import {token} from "./token";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  stega: {
    studioUrl: studioBasePath,
  },
  token,
});

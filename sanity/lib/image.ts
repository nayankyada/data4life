import {createImageUrlBuilder, SanityImageSource} from "@sanity/image-url";

import {dataset, projectId} from "@/sanity/env";

const imageBuilder = createImageUrlBuilder({
  projectId: projectId || "",
  dataset: dataset || "",
});

export const urlForImage = (source: SanityImageSource) => {
  return imageBuilder?.image(source).auto("format").fit("max");
};

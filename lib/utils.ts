import {Seo} from "@/sanity.types";
import {urlForImage} from "@/sanity/lib/image";
import {clsx, type ClassValue} from "clsx";
import {twMerge} from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getVideoToPlayUrl = (playbackId: string) =>
  `https://stream.mux.com/${playbackId}.m3u8`;

export const getPosterUrl = (playbackId: string) =>
  `https://image.mux.com/${playbackId}/thumbnail.jpg`;

export const getTitleCase = (name: string) => {
  const titleTemp = name.replace(/([A-Z])/g, " $1");
  return titleTemp.charAt(0).toUpperCase() + titleTemp.slice(1);
};

export const createMetadata = ({
  seoTitle,
  seoDescription,
  seoImage,
  slug,
}: Seo & {slug: string}) => {
  return {
    title: seoTitle,
    description: seoDescription,
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_URL}${slug}`,
    },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      images: urlForImage(seoImage).url(),
    },
  };
};

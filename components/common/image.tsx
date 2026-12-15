"use client";

import {studioTitle} from "@/sanity/env";
import {urlForImage} from "@/sanity/lib/image";
import {SanityAsset} from "@sanity/image-url";
import Image, {ImageProps} from "next/image";

type Props = Omit<ImageProps, "src" | "alt"> & {
  src: SanityAsset | null;
  alt?: string;
  ref?: React.RefObject<HTMLImageElement | null>;
  onLoad?: () => void;
};

export const SanityImage = ({src, alt, ref, onLoad, width, height, fill, ...props}: Props) => {
  const altText = alt || src?.asset?.altText || studioTitle;

  return (
    <Image
      src={src ? urlForImage(src).url() : ""}
      alt={altText}
      sizes="(min-width: 1200px) 85vw, (min-width: 768px) 75vw"
      loader={({width, quality = 100}) =>
        src ? urlForImage(src).width(width).quality(quality).url() : ""
      }
      ref={ref}
      onLoad={onLoad}
      width={width}
      height={height}
      fill={fill}
      {...props}
    />
  );
};

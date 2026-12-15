import {stegaClean} from "next-sanity";
import type {SanityAsset} from "@sanity/image-url";
import {SanityImage} from "@/components/common/image";
import RichText from "@/components/common/rich-text";
import {cn} from "@/lib/utils";
import type {SectionOf} from "./types";

export function TextWithImage({section}: {section: SectionOf<"textWithImage">}) {
  const imageFirst = stegaClean(section.imagePlacement) === "start";
  return (
    <section className="grid items-center gap-8 md:grid-cols-2">
      <div className={cn("flex flex-col gap-4", imageFirst && "md:order-2")}>
        {section.heading ? <h2 className="text-2xl font-semibold">{section.heading}</h2> : null}
        <RichText content={section.body} className="flex flex-col gap-3" />
      </div>
      {section.image?.asset ? (
        <SanityImage
          src={section.image as SanityAsset}
          alt={section.image.alt ?? ""}
          width={800}
          height={600}
          className="h-auto w-full rounded-lg object-cover"
        />
      ) : null}
    </section>
  );
}

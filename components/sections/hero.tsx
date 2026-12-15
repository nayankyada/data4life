import {SanityImage} from "@/components/common/image";
import {CmsLink} from "@/components/common/cmsLink";
import type {SanityAsset} from "@sanity/image-url";
import type {SectionOf} from "./types";

export function Hero({section, isFirst}: {section: SectionOf<"hero">; isFirst: boolean}) {
  const Heading = isFirst ? "h1" : "h2";
  return (
    <section className="grid items-center gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Heading className="text-4xl font-semibold">{section.heading}</Heading>
        {section.text ? <p className="text-lg">{section.text}</p> : null}
        {section.actions?.length ? (
          <div className="flex flex-wrap gap-3">
            {section.actions.map((action) => (
              <CmsLink
                key={action._key}
                link={action}
                className="bg-brand rounded-md px-4 py-2 font-medium text-white"
              />
            ))}
          </div>
        ) : null}
      </div>
      {section.image?.asset ? (
        <SanityImage
          src={section.image as SanityAsset}
          alt={section.image.alt ?? ""}
          width={800}
          height={600}
          className="h-auto w-full rounded-lg object-cover"
          priority={isFirst}
        />
      ) : null}
    </section>
  );
}

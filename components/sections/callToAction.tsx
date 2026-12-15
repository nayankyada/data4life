import {CmsLink} from "@/components/common/cmsLink";
import type {SectionOf} from "./types";

export function CallToAction({section}: {section: SectionOf<"callToAction">}) {
  return (
    <section className="bg-muted flex flex-col items-start gap-4 rounded-lg p-8">
      <h2 className="text-2xl font-semibold">{section.heading}</h2>
      {section.text ? <p>{section.text}</p> : null}
      <CmsLink
        link={section.action}
        className="bg-brand rounded-md px-4 py-2 font-medium text-white"
      />
    </section>
  );
}

import {Hero} from "./hero";
import {TextWithImage} from "./textWithImage";
import {Stats} from "./stats";
import {ProductCards} from "./productCards";
import {CallToAction} from "./callToAction";
import {JobList} from "./jobList";
import type {SectionData} from "./types";

/** Renders the page builder. The same sections are available on every page. */
export function Sections({sections}: {sections: SectionData[] | null}) {
  if (!sections?.length) return null;

  return sections.map((section, index) => {
    switch (section._type) {
      case "hero":
        return <Hero key={section._key} section={section} isFirst={index === 0} />;
      case "textWithImage":
        return <TextWithImage key={section._key} section={section} />;
      case "stats":
        return <Stats key={section._key} section={section} />;
      case "productCards":
        return <ProductCards key={section._key} section={section} />;
      case "callToAction":
        return <CallToAction key={section._key} section={section} />;
      case "jobList":
        return <JobList key={section._key} section={section} />;
      default:
        return null;
    }
  });
}

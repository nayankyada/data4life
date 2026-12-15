import {defineArrayMember, defineType} from "sanity";
import {hero} from "./hero";
import {textWithImage} from "./textWithImage";
import {stats} from "./stats";
import {productCards} from "./productCards";
import {callToAction} from "./callToAction";
import {jobList} from "./jobList";

export const sections = [hero, textWithImage, stats, productCards, callToAction, jobList];

/** The page builder: the same set of sections is available on every page. */
export const pageBuilder = defineType({
  name: "pageBuilder",
  title: "Sections",
  type: "array",
  of: sections.map((section) => defineArrayMember({type: section.name})),
});

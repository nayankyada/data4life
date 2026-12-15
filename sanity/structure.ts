import {Briefcase, CornerDownRight, FileText, House, Info, Package, Settings} from "lucide-react";
import type {ComponentType} from "react";
import type {StructureBuilder, StructureResolver} from "sanity/structure";
import {supportedLanguages} from "@/i18n/languages";
import {pageTypeTitles} from "@/lib/pageTypes";

type Icon = ComponentType;

/** Fixed-ID document (e.g. Site Settings). */
const singleton = (S: StructureBuilder, type: string, title: string, icon: Icon) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title));

/**
 * Translated type: one list with every language's documents (the preview shows the language).
 * "+" offers one template per language; translations are linked from each document's
 * Translations menu.
 */
const translatedType = (S: StructureBuilder, type: string, title: string, icon: Icon) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(
      S.documentTypeList(type)
        .id(`${type}-list`)
        .title(title)
        .defaultOrdering([{field: "language", direction: "desc"}])
        .initialValueTemplates(
          supportedLanguages.map((language) =>
            S.initialValueTemplateItem(`${type}-${language.id}`),
          ),
        ),
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      singleton(S, "siteSettings", "Site Settings", Settings),
      S.divider(),
      S.listItem()
        .id("pages")
        .title("Pages")
        .icon(FileText)
        .child(
          S.list()
            .id("pages-list")
            .title("Pages")
            .items([
              translatedType(S, "home", pageTypeTitles.home, House),
              translatedType(S, "aboutPage", pageTypeTitles.aboutPage, Info),
              translatedType(S, "productsPage", pageTypeTitles.productsPage, Package),
              translatedType(S, "jobsPage", pageTypeTitles.jobsPage, Briefcase),
            ]),
        ),
      translatedType(S, "productDetail", pageTypeTitles.productDetail, Package),
      translatedType(S, "jobDetail", pageTypeTitles.jobDetail, Briefcase),
      S.divider(),
      S.documentTypeListItem("redirect").title("Redirects").icon(CornerDownRight),
    ]);

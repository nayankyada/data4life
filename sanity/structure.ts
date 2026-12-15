import {Briefcase, CornerDownRight, FileText, Languages, Package, Settings} from "lucide-react";
import type {ComponentType} from "react";
import type {StructureBuilder, StructureResolver} from "sanity/structure";
import {supportedLanguages} from "@/i18n/languages";

type Icon = ComponentType;

/** Fixed-ID document (e.g. Site Settings). */
const singleton = (S: StructureBuilder, type: string, title: string, icon: Icon) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title));

/**
 * Translated type: one list per language (new documents created there get that language),
 * plus "All languages".
 */
const translatedType = (S: StructureBuilder, type: string, title: string, icon: Icon) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(
      S.list()
        .id(`${type}-languages`)
        .title(title)
        .items([
          ...supportedLanguages.map((language) =>
            S.listItem()
              .id(`${type}-${language.id}`)
              .title(`${title} (${language.title})`)
              .icon(Languages)
              .child(
                S.documentList()
                  .id(`${type}-${language.id}-list`)
                  .title(`${title} (${language.title})`)
                  .schemaType(type)
                  .filter("_type == $type && language == $language")
                  .params({type, language: language.id})
                  .initialValueTemplates([S.initialValueTemplateItem(`${type}-${language.id}`)]),
              ),
          ),
          S.divider(),
          S.documentTypeListItem(type).id(`${type}-all`).title("All languages").icon(icon),
        ]),
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      singleton(S, "siteSettings", "Site Settings", Settings),
      S.divider(),
      translatedType(S, "page", "Pages", FileText),
      S.documentTypeListItem("product").title("Products").icon(Package),
      translatedType(S, "job", "Jobs", Briefcase),
      S.divider(),
      S.documentTypeListItem("redirect").title("Redirects").icon(CornerDownRight),
    ]);

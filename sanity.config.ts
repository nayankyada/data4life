"use client";

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\app\studio\[[...tool]]\page.tsx` route
 */

import {visionTool} from "@sanity/vision";
import {defineConfig} from "sanity";
import {structureTool} from "sanity/structure";
import {presentationTool} from "sanity/presentation";

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {schemaNames, schemaTypes, singletonType, translatableTypes} from "./sanity/schemaTypes";
import {structure} from "./sanity/structure";
import {withSlugRedirects} from "./sanity/actions/publishWithRedirects";
import {findTextTool} from "./sanity/tools/findText";
import {simplerColorInput} from "sanity-plugin-simpler-color-input";
import {media} from "sanity-plugin-media";
import {muxInput} from "sanity-plugin-mux-input";
import {documentInternationalization} from "@sanity/document-internationalization";
import {internationalizedArray} from "sanity-plugin-internationalized-array";
import {defaultLocale, supportedLanguages} from "./i18n/languages";
import {detailPageTypes} from "./lib/pageTypes";
import {
  studioBasePath,
  studioTitle,
  studioName,
  projectId,
  dataset,
  apiVersion,
} from "./sanity/env";

const singletonActions = new Set<string>(["publish", "discardChanges", "restore"]);

const singletonTypes = new Set<string>([...singletonType]);

// Product and job pages: the only pages with a slug (see lib/paths.ts)
const slugRedirectTypes = new Set<string>(detailPageTypes);

const enabledTranslatableTypes = translatableTypes.filter((type) =>
  (schemaNames as string[]).includes(type),
);

export default defineConfig({
  name: studioName,
  basePath: studioBasePath,
  title: studioTitle,
  projectId: projectId,
  dataset: dataset,
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema: {
    types: schemaTypes,
    // Hide singleton templates, and the language-less default template of translated types
    // (the translation plugin adds per-language ones, e.g. "aboutPage-en", "aboutPage-de").
    templates: (templates) =>
      templates.filter(
        ({id, schemaType}) =>
          !singletonTypes.has(schemaType) &&
          !(enabledTranslatableTypes.includes(schemaType) && id === schemaType),
      ),
  },
  document: {
    actions: (input, context) => {
      if (singletonTypes.has(context.schemaType)) {
        return input.filter(({action}) => action && singletonActions.has(action));
      }
      // Publishing a changed slug creates a redirect from the old URL
      if (slugRedirectTypes.has(context.schemaType)) {
        return input.map((action) =>
          action.action === "publish" ? withSlugRedirects(action) : action,
        );
      }
      return input;
    },
  },
  // Lists leftover mentions of a name, e.g. "D4L Collect" after the rename (lib/findText.ts)
  tools: (tools) => [...tools, findTextTool],
  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: apiVersion}),
    media(),
    muxInput(),
    presentationTool({
      previewUrl: {
        previewMode: {
          enable: "/api/draft-mode/enable",
          disable: "/api/draft-mode/disable",
        },
      },
    }),
    simplerColorInput({
      defaultColorFormat: "rgba",
      // Placeholder brand colour (dummy), replace with the real palette
      defaultColorList: [{label: "Data4Life blue (placeholder)", value: "#1F4E8C"}],
      enableSearch: true,
      showColorValue: true,
    }),
    // Field-level translations inside shared documents (e.g. the "About" line in Site Settings)
    internationalizedArray({
      languages: supportedLanguages.map(({id, title}) => ({id, title})),
      defaultLanguages: [defaultLocale],
      fieldTypes: ["text"],
      buttonAddAll: true,
    }),
    // Document-level translations: one document per language for `translatableTypes`.
    // Guarded because the plugin rejects unknown types and an empty list.
    ...(enabledTranslatableTypes.length > 0
      ? [
          documentInternationalization({
            supportedLanguages: supportedLanguages.map(({id, title}) => ({id, title})),
            schemaTypes: enabledTranslatableTypes,
          }),
        ]
      : []),
  ],
});

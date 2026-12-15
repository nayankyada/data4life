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
import {simplerColorInput} from "sanity-plugin-simpler-color-input";
import {media} from "sanity-plugin-media";
import {muxInput} from "sanity-plugin-mux-input";
import {documentInternationalization} from "@sanity/document-internationalization";
import {supportedLanguages} from "./i18n/languages";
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
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({action}) => action && singletonActions.has(action))
        : input,
  },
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
      defaultColorList: [{label: "Red", value: "#FF0000"}],
      enableSearch: true,
      showColorValue: true,
    }),
    // Switches on once a translatable type exists in the schema (the plugin rejects
    // unknown types and an empty list); `page` and `job` are added in step 2.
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

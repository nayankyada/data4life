export function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage);
  }

  return v;
}

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const studioName = assertValue(
  process.env.NEXT_PUBLIC_SANITY_STUDIO_NAME,
  "Missing environment variable: NEXT_PUBLIC_SANITY_STUDIO_NAME",
);

export const studioBasePath = assertValue(
  process.env.NEXT_PUBLIC_SANITY_STUDIO_BASE_PATH,
  "Missing environment variable: NEXT_PUBLIC_SANITY_STUDIO_BASE_PATH",
);

export const studioTitle = assertValue(
  process.env.NEXT_PUBLIC_SANITY_STUDIO_TITLE,
  "Missing environment variable: NEXT_PUBLIC_SANITY_STUDIO_TITLE",
);

export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-28";

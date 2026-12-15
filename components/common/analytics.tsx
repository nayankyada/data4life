"use client";

import Clarity from "@microsoft/clarity";
import {GoogleAnalytics, GoogleTagManager} from "@next/third-parties/google";
import {useEffect} from "react";

export function Analytics() {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID) return;
    Clarity.init(process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID);
  }, []);

  return (
    <>
      {process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID && (
        <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID || ""} />
      )}
      {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || ""} />
      )}
    </>
  );
}

import Script from "next/script";

export function Cookiebot() {
  const cookiebotId = process.env.NEXT_PUBLIC_COOKIEBOT_ID;

  if (!cookiebotId) {
    return null;
  }

  return (
    <Script
      id="Cookiebot"
      src="https://consent.cookiebot.com/uc.js"
      data-cbid={cookiebotId}
      data-blockingmode="auto"
      strategy="beforeInteractive"
    />
  );
}

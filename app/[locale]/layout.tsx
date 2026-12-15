import type {Metadata, Viewport} from "next";
import type {CSSProperties} from "react";
import {Montserrat} from "next/font/google";
import {notFound} from "next/navigation";
import {draftMode} from "next/headers";
import {stegaClean} from "next-sanity";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {getTranslations, setRequestLocale} from "next-intl/server";
import "../globals.css";
import {cn} from "@/lib/utils";
import {routing} from "@/i18n/routing";
import {SanityLive} from "@/sanity/lib/live";
import {getSettings} from "@/sanity/lib/settings";
import {buildSiteMetadata} from "@/lib/metadata";
import DisableDraft from "@/components/common/disableDraft";
import CustomVisualEditing from "@/components/common/CustomVisualEditing";
import {Analytics} from "@/components/common/analytics";
import {Cookiebot} from "@/components/common/cookiebot";
import {Header} from "@/components/layout/header";
import {Footer} from "@/components/layout/footer";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

/** Site-wide defaults from Site Settings: name, "About" line, logo. Pages override. */
export async function generateMetadata({params}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return buildSiteMetadata(await getSettings(locale, false), locale);
}

export async function generateViewport({params}: LayoutProps<"/[locale]">): Promise<Viewport> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const settings = await getSettings(locale, false);
  return {themeColor: settings?.primaryColor ?? undefined};
}

export default async function LocaleLayout({children, params}: LayoutProps<"/[locale]">) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Enables static rendering for next-intl in this segment
  setRequestLocale(locale);

  const [{isEnabled: isDraftMode}, settings, t] = await Promise.all([
    draftMode(),
    getSettings(locale),
    getTranslations("Navigation"),
  ]);

  // Main colour from Site Settings → --brand (bg-brand, text-brand, border-brand)
  const brandColor = stegaClean(settings?.primaryColor);
  const brandStyle = brandColor ? ({"--brand": brandColor} as CSSProperties) : undefined;

  return (
    <html
      lang={locale}
      className={cn("h-full", "antialiased", montserrat.variable)}
      style={brandStyle}
    >
      <body
        className={cn(
          "flex min-h-full min-w-[320px] flex-col",
          isDraftMode ? "overflow-x-hidden" : "",
        )}
      >
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
          >
            {t("skipToContent")}
          </a>
          <Header settings={settings} locale={locale} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer settings={settings} locale={locale} />
          <SanityLive />
          <Analytics />
          <Cookiebot />
          {isDraftMode ? (
            <>
              <CustomVisualEditing />
              <DisableDraft />
            </>
          ) : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

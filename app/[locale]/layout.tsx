import type {Metadata} from "next";
import {Montserrat} from "next/font/google";
import {notFound} from "next/navigation";
import {draftMode} from "next/headers";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {setRequestLocale} from "next-intl/server";
import "../globals.css";
import {cn} from "@/lib/utils";
import {routing} from "@/i18n/routing";
import {SanityLive} from "@/sanity/lib/live";
import DisableDraft from "@/components/common/disableDraft";
import CustomVisualEditing from "@/components/common/CustomVisualEditing";
import {Analytics} from "@/components/common/analytics";
import {Cookiebot} from "@/components/common/cookiebot";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

// Replaced by brand settings from Sanity in step 5.
export const metadata: Metadata = {
  title: "Data4Life",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function LocaleLayout({children, params}: LayoutProps<"/[locale]">) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Enables static rendering for next-intl in this segment
  setRequestLocale(locale);

  const {isEnabled: isDraftMode} = await draftMode();

  return (
    <html lang={locale} className={cn("h-full", "antialiased", montserrat.variable)}>
      <body
        className={cn(
          "flex min-h-full min-w-[320px] flex-col",
          isDraftMode ? "overflow-x-hidden" : "",
        )}
      >
        <NextIntlClientProvider>
          <main>{children}</main>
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

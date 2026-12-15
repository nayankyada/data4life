"use client";

import {useLocale, useTranslations} from "next-intl";
import type {MouseEvent} from "react";
import {supportedLanguages} from "@/i18n/languages";

/**
 * Switches to the same page in another language. Translated pages have different slugs
 * (/en/about ↔ /de/unternehmen), so the target comes from the page's hreflang alternates
 * in <head>, which are built from its Sanity translations. Falls back to that language's homepage.
 */
function translatedPath(language: string) {
  const link = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${language}"]`,
  );
  return link ? new URL(link.href).pathname : null;
}

export function LanguageSwitch() {
  const locale = useLocale();
  const t = useTranslations("LanguageSwitch");

  const onClick = (event: MouseEvent<HTMLAnchorElement>, language: string) => {
    const path = translatedPath(language);
    if (path) {
      event.preventDefault();
      window.location.assign(path);
    }
  };

  return (
    <nav aria-label={t("label")}>
      <ul className="flex gap-3 text-sm font-medium">
        {supportedLanguages.map((language) => (
          <li key={language.id}>
            {language.id === locale ? (
              <span aria-current="true" className="text-brand underline underline-offset-4">
                {language.id.toUpperCase()}
              </span>
            ) : (
              <a
                href={`/${language.id}`}
                hrefLang={language.id}
                lang={language.id}
                title={language.title}
                onClick={(event) => onClick(event, language.id)}
                className="hover:text-brand"
              >
                {language.id.toUpperCase()}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

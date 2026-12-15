import Link from "next/link";
import {getTranslations} from "next-intl/server";
import type {SanityAsset} from "@sanity/image-url";
import {SanityImage} from "@/components/common/image";
import {resolveNavItem} from "@/lib/links";
import type {Settings} from "@/sanity/lib/settings";
import {LanguageSwitch} from "./languageSwitch";

export async function Header({settings, locale}: {settings: Settings | null; locale: string}) {
  const t = await getTranslations("Navigation");
  const name = settings?.organisationName ?? "Data4Life";
  const items = (settings?.headerNavigation ?? [])
    .map((item) => resolveNavItem(item, locale))
    .filter((item) => item !== null);

  return (
    <header className="border-brand border-t-4 border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-4">
        <Link href={`/${locale}`} className="shrink-0">
          {settings?.logo?.asset ? (
            <SanityImage
              src={settings.logo as SanityAsset}
              alt={settings.logo.alt || name}
              width={160}
              height={32}
              className="h-8 w-auto"
              priority
            />
          ) : (
            <span className="text-brand text-xl font-bold">{name}</span>
          )}
        </Link>
        <nav aria-label={t("main")} className="order-3 w-full sm:order-none sm:w-auto">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
            {items.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch />
      </div>
    </header>
  );
}

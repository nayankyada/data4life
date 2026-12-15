import Link from "next/link";
import {getTranslations} from "next-intl/server";
import {resolveNavItem} from "@/lib/links";
import type {Settings} from "@/sanity/lib/settings";

export async function Footer({settings, locale}: {settings: Settings | null; locale: string}) {
  const t = await getTranslations("Navigation");
  const name = settings?.organisationName ?? "Data4Life";
  const items = (settings?.footerNavigation ?? [])
    .map((item) => resolveNavItem(item, locale))
    .filter((item) => item !== null);

  return (
    <footer className="bg-muted mt-auto border-t">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-2">
          <p className="text-brand text-lg font-semibold">{name}</p>
          {settings?.about ? <p className="max-w-prose text-sm">{settings.about}</p> : null}
        </div>
        <nav aria-label={t("footer")}>
          <ul className="flex flex-col gap-2 text-sm">
            {items.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="hover:text-brand hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-muted-foreground text-sm sm:col-span-2">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}

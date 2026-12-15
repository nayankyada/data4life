import Link from "next/link";
import {getTranslations} from "next-intl/server";
import type {SanityAsset} from "@sanity/image-url";
import {SanityImage} from "@/components/common/image";
import {getPagePath} from "@/lib/links";
import type {SectionOf} from "./types";

export async function ProductCards({section}: {section: SectionOf<"productCards">}) {
  const t = await getTranslations("ProductCards");
  return (
    <section className="flex flex-col gap-6">
      {section.heading ? <h2 className="text-2xl font-semibold">{section.heading}</h2> : null}
      {section.intro ? <p>{section.intro}</p> : null}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {section.cards?.map((card) => {
          const name = card.product?.title ?? "";
          const href = getPagePath(card.product);
          return (
            <li key={card._key} className="flex flex-col gap-3 rounded-lg border p-6">
              {card.product?.logo?.asset ? (
                <SanityImage
                  src={card.product.logo as SanityAsset}
                  alt={card.product.logo.alt ?? name}
                  width={120}
                  height={60}
                  className="h-12 w-auto object-contain"
                />
              ) : null}
              <h3 className="text-xl font-semibold">{name}</h3>
              {card.description ? <p>{card.description}</p> : null}
              {href ? (
                <Link href={href} className="text-brand mt-auto font-medium underline">
                  {t("learnMore", {name})}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

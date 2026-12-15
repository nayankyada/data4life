import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-6 py-24">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p>{t("description")}</p>
      <Link href="/" className="underline">
        {t("backHome")}
      </Link>
    </div>
  );
}

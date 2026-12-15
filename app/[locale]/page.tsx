import {setRequestLocale} from "next-intl/server";

// Placeholder until the page builder lands in step 6.
export default async function HomePage({params}: PageProps<"/[locale]">) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <div>Home Page ({locale})</div>;
}

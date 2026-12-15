import {Sections} from "@/components/sections";
import type {PageData} from "@/components/sections/types";
import {getPageTitle} from "@/lib/links";

export function PageView({page}: {page: PageData}) {
  // The first hero renders the <h1>; otherwise the page title does.
  const startsWithHero = page.sections?.[0]?._type === "hero";
  return (
    <article className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-12">
      {startsWithHero ? null : <h1 className="text-4xl font-semibold">{getPageTitle(page)}</h1>}
      <Sections sections={page.sections} />
    </article>
  );
}

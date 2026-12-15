import type {SectionOf} from "./types";

export function Stats({section}: {section: SectionOf<"stats">}) {
  return (
    <section className="flex flex-col gap-6">
      {section.heading ? <h2 className="text-2xl font-semibold">{section.heading}</h2> : null}
      {section.intro ? <p>{section.intro}</p> : null}
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {section.items?.map((item) => (
          <div key={item._key} className="border-brand flex flex-col gap-1 border-l-4 pl-4">
            <dt className="order-2">{item.label}</dt>
            <dd className="order-1 text-4xl font-semibold">{item.value}</dd>
            {item.source?.title ? (
              <dd className="text-muted-foreground order-3 text-sm">
                {item.source.url ? (
                  <a
                    href={item.source.url}
                    className="underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.source.title}
                  </a>
                ) : (
                  item.source.title
                )}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}

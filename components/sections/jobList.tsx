import {getTranslations} from "next-intl/server";
import {stegaClean} from "next-sanity";
import type {SectionOf} from "./types";

const employmentTypes = ["fullTime", "partTime", "workingStudent", "internship"] as const;

export async function JobList({section}: {section: SectionOf<"jobList">}) {
  const t = await getTranslations("Jobs");
  const jobs = section.jobs ?? [];

  return (
    <section className="flex flex-col gap-6">
      {section.heading ? <h2 className="text-2xl font-semibold">{section.heading}</h2> : null}
      {section.intro ? <p>{section.intro}</p> : null}
      {jobs.length === 0 ? (
        <p>{section.emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {jobs.map((job) => {
            const type = stegaClean(job.employmentType);
            const typeLabel =
              type && (employmentTypes as readonly string[]).includes(type)
                ? t(`employmentType.${type as (typeof employmentTypes)[number]}`)
                : null;
            return (
              <li key={job._id} className="flex flex-col gap-2 rounded-lg border p-6">
                <h3 className="text-xl font-semibold">{job.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {[job.department, job.location, typeLabel].filter(Boolean).join(" · ")}
                </p>
                {job.summary ? <p>{job.summary}</p> : null}
                {job.applyUrl ? (
                  <a href={job.applyUrl} className="text-brand font-medium underline">
                    {t("apply")}
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

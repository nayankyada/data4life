import {getTranslations} from "next-intl/server";
import {stegaClean} from "next-sanity";

const employmentTypes = ["fullTime", "partTime", "workingStudent", "internship"] as const;

type Job = {department?: string | null; location?: string | null; employmentType?: string | null};

/** "Department · Location · Full-time", with the employment type translated. */
export async function JobFacts({job, className}: {job: Job; className?: string}) {
  const t = await getTranslations("Jobs");
  const type = stegaClean(job.employmentType);
  const typeLabel =
    type && (employmentTypes as readonly string[]).includes(type)
      ? t(`employmentType.${type as (typeof employmentTypes)[number]}`)
      : null;
  return (
    <p className={className ?? "text-muted-foreground text-sm"}>
      {[job.department, job.location, typeLabel].filter(Boolean).join(" · ")}
    </p>
  );
}

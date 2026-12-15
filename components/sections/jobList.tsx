import Link from "next/link";
import {JobFacts} from "@/components/common/jobFacts";
import {getPagePath} from "@/lib/links";
import type {SectionOf} from "./types";

/** All job pages in the page's language, each linking to its own page. */
export function JobList({section}: {section: SectionOf<"jobList">}) {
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
            const href = getPagePath(job);
            return (
              <li key={job._id} className="relative flex flex-col gap-2 rounded-lg border p-6">
                <h3 className="text-xl font-semibold">
                  {href ? (
                    // The whole card is clickable through the link's ::after
                    <Link href={href} className="hover:text-brand after:absolute after:inset-0">
                      {job.title}
                    </Link>
                  ) : (
                    job.title
                  )}
                </h3>
                <JobFacts job={job} />
                {job.summary ? <p>{job.summary}</p> : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

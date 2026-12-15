import Link from "next/link";
import {getTranslations} from "next-intl/server";
import {stegaClean} from "next-sanity";
import RichText from "@/components/common/rich-text";
import {JobFacts} from "@/components/common/jobFacts";
import type {JobPageData} from "@/components/sections/types";
import {buildPagePath} from "@/lib/paths";

/** A job page: fixed layout (title, facts, description, apply link). */
export async function JobView({job}: {job: JobPageData}) {
  const t = await getTranslations("Jobs");
  const language = stegaClean(job.language);
  const jobsPath = buildPagePath({_type: "jobsPage", language});
  const applyUrl = stegaClean(job.applyUrl);

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      {jobsPath ? (
        <Link href={jobsPath} className="text-brand text-sm underline">
          {t("allJobs")}
        </Link>
      ) : null}
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold">{job.title}</h1>
        <JobFacts job={job} className="text-muted-foreground" />
        {job.summary ? <p className="text-lg">{job.summary}</p> : null}
      </header>
      {job.description ? (
        <RichText content={job.description} className="flex flex-col gap-3" />
      ) : null}
      {applyUrl ? (
        <a
          href={applyUrl}
          className="bg-brand self-start rounded-md px-5 py-3 font-medium text-white hover:opacity-90"
        >
          {t("apply")}
        </a>
      ) : null}
    </article>
  );
}

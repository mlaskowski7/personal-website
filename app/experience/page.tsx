import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { MarkLinkedEntry } from "@/components/files/MarkLinkedEntry";
import { CommitEntry } from "@/components/files/CommitEntry";
import { BRANCH_TEXT } from "@/components/files/GitGraph";
import { BRANCHES, history } from "@/lib/history";

export const metadata: Metadata = {
  title: "Experience",
  description: "Jobs, studies and hackathons as a git history, with Snowflake as the latest commit.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <FileView path="/experience">
      <MarkLinkedEntry />
      <div className="mx-auto w-full max-w-[60rem] px-4 pb-28 pt-7 sm:px-8 lg:pb-14">
        <h1 className="heading">Experience</h1>
        <p className="mt-3.5 max-w-[44rem]">
          Each line is a branch. Several stay open at once, because I work, study and build a startup in parallel.
        </p>
        <ul aria-label="Branches" className="mb-3.5 mt-3.5 flex flex-wrap gap-x-6 text-sm leading-7">
          {BRANCHES.map((branch) => (
            <li key={branch} className={BRANCH_TEXT[branch]}>
              <span aria-hidden="true" className="mr-2 inline-block h-0.5 w-4 bg-current align-middle" />
              {branch}
            </li>
          ))}
        </ul>
        <ol>
          {history.map((row) => (
            <CommitEntry key={row.id} row={row} />
          ))}
        </ol>
      </div>
    </FileView>
  );
}

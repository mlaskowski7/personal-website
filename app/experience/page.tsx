import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { MarkLinkedEntry } from "@/components/files/MarkLinkedEntry";
import { CommitEntry } from "@/components/files/CommitEntry";
import { MergeEntry } from "@/components/files/MergeEntry";
import { graphRows } from "@/lib/gitGraph";

export const metadata: Metadata = {
  title: "Experience",
  description: "Jobs, studies, hackathons and certificates as a git history, with Snowflake as the latest branch.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <FileView path="/experience">
      <MarkLinkedEntry />
      <div className="mx-auto w-full max-w-[60rem] px-4 pb-28 pt-7 sm:px-8 lg:pb-14">
        <h1 className="heading">Experience</h1>
        <p className="mt-3.5 max-w-[44rem]">
          Every job, study or program is a branch that starts and merges on its real dates. Hackathons and certificates
          are commits on main.
        </p>
        <ol className="mt-6">
          {graphRows.map((row, index) =>
            row.kind === "merge" ? (
              <MergeEntry key={`merge-${row.entry.id}`} row={row} />
            ) : (
              <CommitEntry key={row.entry.id} row={row} isLast={index === graphRows.length - 1} />
            )
          )}
        </ol>
      </div>
    </FileView>
  );
}

import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { CareerGraph } from "@/components/files/CareerGraph";
import { HistoryItem } from "@/components/files/HistoryItem";
import { MarkLinkedEntry } from "@/components/files/MarkLinkedEntry";
import { branchEntries, commitEntries } from "@/lib/careerGraph";

export const metadata: Metadata = {
  title: "Experience",
  description: "Jobs, studies, hackathons and certificates as a git history, with Snowflake as the latest branch.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <FileView path="/experience">
      <MarkLinkedEntry />
      <div className="mx-auto w-full max-w-[64rem] space-y-14 px-5 pb-28 pt-7 sm:px-8 lg:pb-14">
        <div>
          <h1 className="heading">Experience</h1>
          <p className="mb-7 mt-3.5 max-w-[46rem]">
            <span className="font-semibold text-blue">Work</span> branches run above main and{" "}
            <span className="font-semibold text-orange">study</span> branches below it. Hackathons and certificates are
            commits on main.
          </p>
          <CareerGraph />
        </div>
        <section aria-labelledby="branches">
          <h2 id="branches" className="subheading mb-7">Branches</h2>
          <ol className="rows">
            {branchEntries.map((entry) => (
              <HistoryItem key={entry.id} entry={entry} />
            ))}
          </ol>
        </section>
        <section aria-labelledby="commits">
          <h2 id="commits" className="subheading mb-7">Commits on main</h2>
          <ol className="rows">
            {commitEntries.map((entry) => (
              <HistoryItem key={entry.id} entry={entry} />
            ))}
          </ol>
        </section>
      </div>
    </FileView>
  );
}

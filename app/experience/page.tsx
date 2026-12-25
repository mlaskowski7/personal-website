import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { GitTree } from "@/components/files/GitTree";
import { MarkLinkedEntry } from "@/components/files/MarkLinkedEntry";

export const metadata: Metadata = {
  title: "Experience",
  description: "Jobs, studies, hackathons and certificates as a git history.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <FileView path="/experience">
      <MarkLinkedEntry />
      <div className="mx-auto w-full max-w-[72rem] px-5 pb-28 pt-7 sm:px-8 lg:pb-14">
        <h1 className="heading mb-5">Experience</h1>
        <noscript>
          <style>{".tree-card { display: block !important; position: static !important; width: auto !important }"}</style>
        </noscript>
        <GitTree />
      </div>
    </FileView>
  );
}

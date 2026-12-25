import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { resumePath } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume as a PDF.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <FileView path="/resume">
      <div className="mx-auto w-full max-w-[60rem] px-5 pb-28 pt-7 sm:px-8 lg:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="heading">Resume</h1>
          <a href={resumePath} download className="button button-primary">Download PDF</a>
        </div>
        <iframe src={resumePath} title="Resume preview" className="mt-7 hidden h-[80vh] w-full rounded-md border border-line bg-raised lg:block" />
        <p className="mt-7 lg:hidden">
          <a href={resumePath} target="_blank" rel="noreferrer" className="text-action">Open the PDF in a new tab</a>
        </p>
      </div>
    </FileView>
  );
}

import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { ProjectBrowser } from "@/components/files/ProjectBrowser";
import { projects } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Projects",
  description: `${projects.length} personal projects in Rust, Go, Java, C#, Python, C++ and TypeScript.`,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <FileView path="/projects">
      <div className="page">
        <LineNumbers />
        <h1 className="heading">Personal projects</h1>
        <p className="mt-3.5 sm:mt-0">Things I built on my own or for a course. All of the code is on GitHub.</p>
        <ProjectBrowser />
      </div>
    </FileView>
  );
}

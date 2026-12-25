"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import {
  certificatesFile,
  contactFile,
  experienceFile,
  projectFiles,
  projectsFile,
  readmeFile,
  resumeFile,
  skillsFile,
  typingTestFile,
  type SiteFile,
} from "@/lib/files";
import { FileLabel } from "./FileLabel";

const ROW = "flex min-h-11 items-center gap-2 pr-3 text-sm lg:min-h-7";
const FILES_BEFORE_PROJECTS = [readmeFile, experienceFile, skillsFile];
const FILES_AFTER_PROJECTS = [certificatesFile, contactFile, resumeFile, typingTestFile];

function FileRow({ file, isNested = false }: { file: SiteFile; isNested?: boolean }) {
  const isActive = usePathname() === file.path;
  return (
    <li>
      <Link
        href={file.path}
        prefetch={isNested ? false : undefined}
        aria-current={isActive ? "page" : undefined}
        className={`${ROW} ${isNested ? "pl-9" : "pl-4"} ${
          isActive ? "bg-raised text-ink shadow-[inset_2px_0_rgb(var(--blue))]" : "text-muted hover:bg-raised/60 hover:text-ink"
        }`}
      >
        <FileLabel file={file} />
      </Link>
    </li>
  );
}

function ProjectsFolder() {
  const pathname = usePathname();
  const [chosenOpen, setChosenOpen] = useState<boolean>();
  const isOpen = chosenOpen ?? projectFiles.some(({ path }) => path === pathname);
  const isActive = pathname === projectsFile.path;
  return (
    <li>
      <div className={`flex ${isActive ? "bg-raised shadow-[inset_2px_0_rgb(var(--blue))]" : "hover:bg-raised/60"}`}>
        <button
          type="button"
          onClick={() => setChosenOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={`${projectsFile.name} folder`}
          className="grid w-9 shrink-0 place-items-center text-muted hover:text-ink"
        >
          <Icon name="chevron" className={`size-3.5 transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`} />
        </button>
        <Link href={projectsFile.path} aria-current={isActive ? "page" : undefined} className={`${ROW} grow`}>
          {projectsFile.name}
        </Link>
      </div>
      {isOpen && (
        <ul>
          {projectFiles.map((file) => (
            <FileRow key={file.path} file={file} isNested />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Explorer() {
  return (
    <nav aria-label="Files">
      <h2 className="px-4 pb-1 pt-3 text-sm font-bold">mateusz-laskowski</h2>
      <ul className="pb-4">
        {FILES_BEFORE_PROJECTS.map((file) => (
          <FileRow key={file.path} file={file} />
        ))}
        <ProjectsFolder />
        {FILES_AFTER_PROJECTS.map((file) => (
          <FileRow key={file.path} file={file} />
        ))}
      </ul>
    </nav>
  );
}

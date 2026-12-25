import Link from "next/link";
import { FileIcon } from "@/components/editor/FileIcon";
import type { Project } from "@/lib/constants";
import { findFile } from "@/lib/files";

interface ProjectListProps {
  projects: Project[];
  headingLevel: "h2" | "h3";
}

export function ProjectList({ projects, headingLevel: Heading }: ProjectListProps) {
  return (
    <ul className="rows">
      {projects.map((project) => {
        const file = findFile(`/projects/${project.slug}`);
        return (
          <li key={project.slug} className="group grid gap-x-6 sm:grid-cols-[minmax(0,1fr)_3rem]">
            <div className="min-w-0">
              <Heading className="flex items-center gap-2.5 font-bold">
                {file && <FileIcon icon={file.icon} />}
                <Link
                  href={`/projects/${project.slug}`}
                  className="group-hover:text-blue group-hover:underline group-hover:underline-offset-4 after:absolute after:inset-0"
                >
                  {project.title}
                </Link>
              </Heading>
              <p>{project.tagline}</p>
              <p className="text-sm leading-7 text-muted">{project.techUsed.map(({ name }) => name).join(", ")}</p>
            </div>
            <p className="text-sm leading-7 text-muted max-sm:hidden">{project.year}</p>
          </li>
        );
      })}
    </ul>
  );
}

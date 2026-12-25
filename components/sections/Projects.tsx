import Image from "next/image";
import Link from "next/link";
import { findProject, projects, type Project } from "@/lib/constants";

const PICTURED_SLUGS = ["titans-game", "stackoverflow-clone"];

const pictured = PICTURED_SLUGS.map(findProject).filter((project) => project !== undefined);
const listed = projects.filter((project) => !PICTURED_SLUGS.includes(project.slug));

function PicturedProject({ project, className }: { project: Project; className: string }) {
  return (
    <Link href={`/projects/${project.slug}`} className={`group block ${className}`}>
      <div className="overflow-hidden rounded-lg border border-line">
        <Image
          src={project.imagePath}
          alt={`Screenshot of ${project.title}`}
          width={1280}
          height={664}
          sizes="(max-width: 1024px) 100vw, 700px"
          className="aspect-[16/9] w-full object-cover object-left-top"
        />
      </div>
      <h3 className="subheading mt-4 group-hover:underline group-hover:underline-offset-4">{project.title}</h3>
      <p className="mt-1 text-muted">{project.tagline}</p>
    </Link>
  );
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="border-t border-line bg-raised py-20 sm:py-28">
      <div className="page">
        <h2 id="projects-title" className="heading mb-10">Projects</h2>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {pictured.map((project, index) => (
            <PicturedProject
              key={project.slug}
              project={project}
              className={index === 0 ? "min-w-0 lg:col-span-7" : "min-w-0 lg:col-span-5 lg:self-end"}
            />
          ))}
        </div>
        <ul className="mt-14 border-t border-line">
          {listed.map((project) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/projects/${project.slug}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 py-4 md:grid-cols-[15rem_minmax(0,1fr)_auto]"
              >
                <span className="font-display text-2xl font-bold leading-tight group-hover:underline group-hover:underline-offset-4">
                  {project.title}
                </span>
                <span className="text-muted max-md:col-span-2 max-md:row-start-2">{project.tagline}</span>
                <span className="tabular-nums text-muted">{project.year}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

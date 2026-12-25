import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileView } from "@/components/editor/FileView";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { FrontMatter } from "@/components/files/FrontMatter";
import { TechList } from "@/components/TechList";
import { findProject, projects } from "@/lib/constants";
import { findFile } from "@/lib/files";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: ProjectPageProps): Promise<Metadata> => {
  const project = findProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
  };
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();
  const path = `/projects/${project.slug}`;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <FileView path={path}>
      <article className="page">
        <LineNumbers />
        <FrontMatter
          fields={[
            { name: "year", value: project.year },
            { name: "language", value: findFile(path)?.language },
          ]}
        />
        <h1 className="heading mt-7">{project.title}</h1>
        <p className="mt-3.5 text-lg sm:mt-0 leading-7 text-blue">{project.tagline}</p>
        <p className="mt-7 max-w-[46rem]">{project.description}</p>
        <div className="mt-7">
          <TechList techs={project.techUsed} label={`Technologies in ${project.title}`} />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={project.repoLink} target="_blank" rel="noreferrer" className="button button-primary">
            View code on GitHub
          </a>
          {project.prodLink && (
            <a href={project.prodLink} target="_blank" rel="noreferrer" className="button button-secondary">
              Open live demo
            </a>
          )}
        </div>
        {project.imagePath && (
          <Image
            src={project.imagePath}
            alt={`Screenshot of ${project.title}`}
            width={1920}
            height={995}
            priority
            sizes="(max-width: 1024px) 100vw, 912px"
            className="mt-10 h-auto w-full rounded-md border border-line"
          />
        )}
        {project.videoUrl && (
          <iframe
            src={project.videoUrl.replace("youtube.com", "youtube-nocookie.com")}
            title={`${project.title} demo video`}
            loading="lazy"
            allowFullScreen
            className="mt-10 aspect-video w-full rounded-md border border-line"
          />
        )}
        <p className="mt-14 border-t border-line pt-5 text-muted">
          Next project
          <Link href={`/projects/${next.slug}`} className="text-action block w-fit text-lg font-bold leading-7">
            {next.title}
          </Link>
        </p>
      </article>
    </FileView>
  );
}

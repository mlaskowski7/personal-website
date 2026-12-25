import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Contact } from "@/components/sections/Contact";
import { TechList } from "@/components/TechList";
import { findProject, projects } from "@/lib/constants";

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
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <>
      <main id="main" className="page pb-24 pt-8 sm:pb-32">
        <Link href="/#projects" className="inline-link inline-flex min-h-11 items-center gap-1">
          <Icon name="back" />
          All projects
        </Link>
        <h1 className="heading mt-6">{project.title}</h1>
        <p className="mt-4 max-w-[40rem] text-xl text-muted">{project.tagline}</p>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <p className="max-w-[42rem] text-lg">{project.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={project.repoLink} target="_blank" rel="noreferrer" className="button button-ball">
                View code on GitHub
              </a>
              {project.prodLink && (
                <a href={project.prodLink} target="_blank" rel="noreferrer" className="button border-2 border-ink hover:bg-ink hover:text-deck">
                  Open live demo
                </a>
              )}
            </div>
          </div>
          <div>
            <h2 className="mb-3 font-semibold text-muted">Built with, in {project.year}</h2>
            <TechList techs={project.techUsed} label={`Technologies in ${project.title}`} />
          </div>
        </div>
        {project.imagePath && (
          <Image
            src={project.imagePath}
            alt={`Screenshot of ${project.title}`}
            width={1920}
            height={995}
            priority
            sizes="(max-width: 1216px) 100vw, 1152px"
            className="mt-12 h-auto w-full rounded-lg border border-line"
          />
        )}
        {project.videoUrl && (
          <iframe
            src={project.videoUrl.replace("youtube.com", "youtube-nocookie.com")}
            title={`${project.title} demo video`}
            loading="lazy"
            allowFullScreen
            className="mt-12 aspect-video w-full rounded-lg border border-line"
          />
        )}
        <p className="mt-16 border-t border-line pt-6 text-muted">
          Next project
          <Link href={`/projects/${next.slug}`} className="subheading block w-fit text-ink hover:underline hover:underline-offset-4">
            {next.title}
          </Link>
        </p>
      </main>
      <Contact />
    </>
  );
}

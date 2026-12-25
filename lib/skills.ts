import {
  activities,
  certifications,
  experienceData,
  projects,
  technologies,
  type Tech,
} from "./constants";
import { slugify } from "./slug";

export interface SkillUse {
  label: string;
  detail: string;
  href: string;
  external?: boolean;
}

export interface Skill extends Tech {
  slug: string;
  jobs: SkillUse[];
  projects: SkillUse[];
  certificates: SkillUse[];
}

const uses = (techs: Tech[] | undefined, name: string): boolean =>
  techs?.some((tech) => tech.name === name) ?? false;

export const laneId = (company: string): string => `lane-${slugify(company)}`;

const toSkill = (tech: Tech): Skill => ({
  ...tech,
  slug: slugify(tech.name),
  jobs: experienceData
    .filter((job) => uses(job.techRelated, tech.name))
    .map((job) => ({
      label: job.company_name,
      detail: job.date,
      href: `#${laneId(job.company_name)}`,
    })),
  projects: [
    ...projects
      .filter((project) => uses(project.techUsed, tech.name))
      .map((project) => ({
        label: project.title,
        detail: project.year,
        href: `/projects/${project.slug}`,
      })),
    ...activities
      .filter((activity) => activity.repoLink && uses(activity.techUsed, tech.name))
      .map((activity) => ({
        label: activity.title,
        detail: activity.date,
        href: activity.repoLink ?? "",
        external: true,
      })),
  ],
  certificates: certifications
    .filter((certificate) => certificate.backs?.includes(tech.name))
    .map((certificate) => ({
      label: certificate.name,
      detail: certificate.year,
      href: certificate.verifyLink ?? "#certificates",
      external: true,
    })),
});

export const skills: Skill[] = technologies.map(toSkill);

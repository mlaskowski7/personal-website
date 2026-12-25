import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { FileView } from "@/components/editor/FileView";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { ContactFields } from "@/components/files/ContactFields";
import { Hero } from "@/components/files/Hero";
import { OpenOldLinks } from "@/components/files/OpenOldLinks";
import { ProjectList } from "@/components/files/ProjectList";
import {
  about,
  categoryLabels,
  certifications,
  emailAddress,
  experienceData,
  projects,
  siteUrl,
  socials,
} from "@/lib/constants";
import { entryId, skills } from "@/lib/skills";

const FEATURED_PROJECTS = ["allegrolike", "titans-game", "lol-soloq-assistant", "gym-planner"];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: about.name,
  jobTitle: about.role,
  worksFor: { "@type": "Organization", name: about.company },
  address: { "@type": "PostalAddress", addressLocality: "Warsaw", addressCountry: "PL" },
  email: emailAddress,
  url: siteUrl,
  sameAs: socials.filter(({ link }) => link.startsWith("https")).map(({ link }) => link),
};

function RecentJobs() {
  return (
    <section aria-labelledby="experience">
      <h2 id="experience" className="subheading mb-7">Experience</h2>
      <ul className="rows">
        {experienceData.map((job) => (
          <li key={job.company_name} className="group grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[1.75rem_minmax(0,1fr)_auto]">
            <BrandIcon src={job.icon} className="size-7" />
            <div>
              <h3 className="font-bold">
                <Link href={`/experience#${entryId(job.company_name)}`} className="after:absolute after:inset-0 group-hover:text-blue group-hover:underline group-hover:underline-offset-4">
                  {job.company_name}
                </Link>
              </h3>
              <p>{job.title}</p>
            </div>
            <p className={`text-sm leading-7 max-sm:col-start-2 ${job.current ? "text-green" : "text-muted"}`}>{job.date}</p>
          </li>
        ))}
      </ul>
      <Link href="/experience" className="text-action inline-flex min-h-7 max-sm:min-h-11 items-center">Read the full history</Link>
    </section>
  );
}

function SkillSummary() {
  return (
    <section aria-labelledby="stack">
      <h2 id="stack" className="subheading mb-7">Tech stack</h2>
      <dl>
        {Object.entries(categoryLabels).map(([category, label]) => (
          <div key={category} className="gap-x-3 max-sm:py-1 sm:flex">
            <dt className="w-32 shrink-0 text-cyan">{label}:</dt>
            <dd className="flex flex-wrap">
              {skills
                .filter((skill) => skill.category === category)
                .map((skill, index, list) => (
                  <span key={skill.name}>
                    <Link href={`/skills#${skill.slug}`} prefetch={false} className="text-green hover:underline hover:underline-offset-4">
                      {skill.name}
                    </Link>
                    {index < list.length - 1 && <span className="mr-2 text-muted">,</span>}
                  </span>
                ))}
            </dd>
          </div>
        ))}
      </dl>
      <Link href="/skills" className="text-action inline-flex min-h-7 max-sm:min-h-11 items-center">See where I used each one</Link>
    </section>
  );
}

function CertificateSummary() {
  return (
    <section aria-labelledby="certificates">
      <h2 id="certificates" className="subheading mb-7">Certificates</h2>
      <ul>
        {certifications.map(({ name, year }) => (
          <li key={name} className="relative pl-6">
            <span aria-hidden="true" className="absolute left-0 text-muted">-</span>
            {name} <span className="text-muted">({year})</span>
          </li>
        ))}
      </ul>
      <Link href="/certificates" className="text-action inline-flex min-h-7 max-sm:min-h-11 items-center">Verify the certificates</Link>
    </section>
  );
}

export default function HomePage() {
  return (
    <FileView path="/">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <OpenOldLinks />
      <div className="relative">
        <Hero />
        <div className="page space-y-14">
          <LineNumbers start={23} />
          <RecentJobs />
          <SkillSummary />
          <CertificateSummary />
          <section aria-labelledby="about">
            <h2 id="about" className="subheading mb-7">About me</h2>
            <div className="max-w-[46rem] space-y-7">
              <p>{about.approach}</p>
              <p>{about.outsideWork}</p>
            </div>
          </section>
          <section aria-labelledby="projects">
            <h2 id="projects" className="subheading mb-7">Projects</h2>
            <ProjectList projects={projects.filter(({ slug }) => FEATURED_PROJECTS.includes(slug))} headingLevel="h3" />
            <Link href="/projects" className="text-action inline-flex min-h-7 max-sm:min-h-11 items-center">
              Browse all {projects.length} projects
            </Link>
          </section>
          <section aria-labelledby="contact">
            <h2 id="contact" className="subheading mb-7">Contact</h2>
            <ContactFields />
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`mailto:${emailAddress}`} className="button button-primary">Write an email</a>
              <CopyEmailButton />
            </div>
          </section>
        </div>
      </div>
    </FileView>
  );
}

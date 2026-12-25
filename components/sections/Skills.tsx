import { skills } from "@/lib/skills";
import { SkillFinder } from "./SkillFinder";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="page py-20 sm:py-28">
      <h2 id="skills-title" className="heading">Skills</h2>
      <p className="mb-10 mt-4 max-w-[36rem] text-lg text-muted">
        Pick a technology to see the jobs, projects and certificates behind it.
      </p>
      <SkillFinder skills={skills} initialSlug="aws" />
    </section>
  );
}

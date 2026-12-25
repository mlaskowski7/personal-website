import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import type { Skill, SkillUse } from "@/lib/skills";

interface Reference extends SkillUse {
  color: string;
}

const withColor = (uses: SkillUse[], color: string): Reference[] => uses.map((use) => ({ ...use, color }));

const LINK = "underline decoration-current/30 underline-offset-4 hover:decoration-2";

function ReferenceLink({ reference }: { reference: Reference }) {
  const className = `${LINK} ${reference.color}`;
  if (!reference.external) {
    return <Link href={reference.href} prefetch={false} className={className}>{reference.label}</Link>;
  }
  return <a href={reference.href} target="_blank" rel="noreferrer" className={className}>{reference.label}</a>;
}

export function SkillLine({ skill }: { skill: Skill }) {
  const references = [
    ...withColor(skill.jobs, "text-green"),
    ...withColor(skill.projects, "text-blue"),
    ...withColor(skill.certificates, "text-orange"),
  ];
  return (
    <li id={skill.slug} className="skill-line grid scroll-mt-0 gap-x-4 rounded px-2 py-2 sm:py-0 hover:bg-panel sm:grid-cols-[13rem_minmax(0,1fr)]">
      <span className="flex items-center gap-2.5 self-start font-semibold">
        <BrandIcon src={skill.icon} />
        {skill.name}
      </span>
      <ul className="flex flex-wrap text-sm leading-7 max-sm:pl-[1.875rem]">
        {references.map((reference, index) => (
          <li key={reference.label}>
            <ReferenceLink reference={reference} />
            {index < references.length - 1 && <span className="mr-2 text-muted">,</span>}
          </li>
        ))}
      </ul>
    </li>
  );
}

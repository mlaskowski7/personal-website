import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { MarkLinkedEntry } from "@/components/files/MarkLinkedEntry";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { SkillLine } from "@/components/files/SkillLine";
import { categoryLabels } from "@/lib/constants";
import { skills } from "@/lib/skills";

export const metadata: Metadata = {
  title: "Skills",
  description: "Every technology with the jobs, projects and certificates that use it.",
  alternates: { canonical: "/skills" },
};

const LEGEND = [
  { label: "Job", color: "bg-green" },
  { label: "Project", color: "bg-blue" },
  { label: "Certificate", color: "bg-orange" },
];

export default function SkillsPage() {
  return (
    <FileView path="/skills">
      <MarkLinkedEntry />
      <div className="page">
        <LineNumbers />
        <h1 className="heading">Tech stack</h1>
        <p className="mt-3.5 sm:mt-0">Next to each technology is the work behind it. Every name is a link.</p>
        <ul aria-label="Link colors" className="flex flex-wrap gap-x-6 text-sm leading-7">
          {LEGEND.map(({ label, color }) => (
            <li key={label} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-2.5 rounded-sm ${color}`} />
              {label}
            </li>
          ))}
        </ul>
        {Object.entries(categoryLabels).map(([category, label]) => (
          <section key={category} aria-labelledby={`category-${category}`} className="mt-7">
            <h2 id={`category-${category}`} className="subheading">{label}</h2>
            <ul className="-mx-2">
              {skills
                .filter((skill) => skill.category === category)
                .map((skill) => (
                  <SkillLine key={skill.name} skill={skill} />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </FileView>
  );
}

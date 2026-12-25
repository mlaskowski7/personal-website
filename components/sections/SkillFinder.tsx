"use client";

import { useRef, useState } from "react";
import { categoryLabels } from "@/lib/constants";
import type { Skill, SkillUse } from "@/lib/skills";
import { TechIcon } from "../TechList";

const STACKED_LAYOUT = "(max-width: 1023px)";

function UseList({ title, uses }: { title: string; uses: SkillUse[] }) {
  if (uses.length === 0) return null;
  return (
    <div>
      <h4 className="font-semibold text-muted">{title}</h4>
      <ul className="mt-1">
        {uses.map((use) => (
          <li key={use.label} className="flex items-baseline justify-between gap-6 border-b border-line py-2.5 last:border-0">
            <a
              href={use.href}
              target={use.external ? "_blank" : undefined}
              rel={use.external ? "noreferrer" : undefined}
              className="inline-link"
            >
              {use.label}
            </a>
            <span className="shrink-0 text-base tabular-nums text-muted">{use.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkillFinder({ skills, initialSlug }: { skills: Skill[]; initialSlug: string }) {
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const selected = skills.find((skill) => skill.slug === selectedSlug) ?? skills[0];
  const resultsRef = useRef<HTMLDivElement>(null);

  const select = (slug: string) => {
    setSelectedSlug(slug);
    const isStacked = window.matchMedia(STACKED_LAYOUT).matches;
    if (isStacked) resultsRef.current?.scrollIntoView({ block: "center" });
  };

  const categories = Object.entries(categoryLabels);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
      <div className="space-y-6">
        {categories.map(([category, label]) => (
          <div key={category} role="group" aria-label={label}>
            <p className="mb-2 font-semibold text-muted">{label}</p>
            <div className="flex flex-wrap gap-2">
              {skills
                .filter((skill) => skill.category === category)
                .map((skill) => (
                  <button
                    key={skill.slug}
                    type="button"
                    aria-pressed={skill.slug === selected.slug}
                    onClick={() => select(skill.slug)}
                    className="flex min-h-11 items-center gap-2 rounded-full border border-control bg-raised pl-2.5 pr-4 font-semibold hover:border-ink aria-pressed:border-ball aria-pressed:bg-ball aria-pressed:text-on-ball"
                  >
                    <TechIcon tech={skill} />
                    {skill.name}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div ref={resultsRef} aria-live="polite" className="scroll-mt-20 lg:min-h-[32rem]">
        <h3 className="subheading mb-5 !text-4xl">Where I used {selected.name}</h3>
        <div className="space-y-6">
          <UseList title="At work" uses={selected.jobs} />
          <UseList title="In projects" uses={selected.projects} />
          <UseList title="Certificates" uses={selected.certificates} />
        </div>
      </div>
    </div>
  );
}

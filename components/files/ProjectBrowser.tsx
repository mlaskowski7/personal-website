"use client";

import { useState } from "react";
import { projects } from "@/lib/constants";
import { findFile, type Language } from "@/lib/files";
import { ProjectList } from "./ProjectList";

const languageOf = (slug: string): Language | undefined => findFile(`/projects/${slug}`)?.language;
const isLanguage = (language: Language | undefined): language is Language => language !== undefined;
const LANGUAGES = [...new Set(projects.map(({ slug }) => languageOf(slug)).filter(isLanguage))];

export function ProjectBrowser() {
  const [language, setLanguage] = useState<Language | null>(null);
  const visible = projects.filter(({ slug }) => !language || languageOf(slug) === language);
  const filters = [{ label: "All", value: null }, ...LANGUAGES.map((value) => ({ label: value, value }))];
  return (
    <>
      <div role="group" aria-label="Filter by main language" className="my-6 sm:my-[1.625rem] flex flex-wrap gap-2">
        {filters.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={language === value}
            onClick={() => setLanguage(value)}
            className={`min-h-11 rounded-md border px-3.5 text-sm sm:min-h-9 ${
              language === value ? "border-action bg-action font-semibold text-on-action" : "border-control hover:bg-raised"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{visible.length} projects</p>
      <ProjectList projects={visible} headingLevel="h2" />
    </>
  );
}

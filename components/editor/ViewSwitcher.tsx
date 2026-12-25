"use client";

import { useState, type ReactNode } from "react";
import type { Language } from "@/lib/files";
import { SourceCode } from "./SourceCode";

const VIEWS = ["Preview", "Source"] as const;

type View = (typeof VIEWS)[number];

interface ViewSwitcherProps {
  breadcrumbs: ReactNode;
  title: string;
  source?: string;
  language: Language;
  children: ReactNode;
}

export function ViewSwitcher({ breadcrumbs, title, source, language, children }: ViewSwitcherProps) {
  const [view, setView] = useState<View>("Preview");
  return (
    <>
      <div className="flex h-crumbs items-center justify-between gap-4 border-b border-line bg-editor px-5 lg:sticky lg:top-[calc(theme(spacing.title)+theme(spacing.tabs))] lg:z-10">
        {breadcrumbs}
        {source && (
          <div role="group" aria-label="View" className="flex h-full shrink-0 text-sm">
            {VIEWS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className={`px-3 -outline-offset-2 ${view === option ? "text-ink shadow-[inset_0_-2px_rgb(var(--blue))]" : "text-muted hover:text-ink"}`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
      {source && view === "Source" ? (
        <>
          <h1 className="sr-only">Source of {title}</h1>
          <SourceCode source={source} language={language} />
        </>
      ) : (
        children
      )}
    </>
  );
}

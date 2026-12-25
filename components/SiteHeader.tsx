"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const SECTIONS = [
  { id: "experience", label: "Experience", className: "" },
  { id: "skills", label: "Skills", className: "hidden sm:flex" },
  { id: "projects", label: "Projects", className: "" },
  { id: "certificates", label: "Certificates", className: "hidden md:flex" },
  { id: "contact", label: "Contact", className: "" },
];

const useActiveSection = (): string | undefined => {
  const [activeId, setActiveId] = useState<string>();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setActiveId((current) => {
            if (entry.isIntersecting) return entry.target.id;
            return current === entry.target.id ? undefined : current;
          });
        }
      },
      { rootMargin: "-45% 0px -54% 0px" }
    );
    for (const { id } of SECTIONS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  return activeId;
};

export function SiteHeader() {
  const activeId = useActiveSection();
  return (
    <header className="on-pool sticky top-0 z-40 bg-pool text-on-pool">
      <div className="page flex h-16 items-center justify-between gap-2">
        <Link href="/" aria-label="ML; Mateusz Laskowski, home" className="flex min-h-11 items-center font-display text-3xl font-extrabold">
          ML;
        </Link>
        <nav aria-label="Main" className="flex items-center sm:gap-2">
          {SECTIONS.map(({ id, label, className }) => (
            <Link
              key={id}
              href={`/#${id}`}
              aria-current={activeId === id ? "location" : undefined}
              className={`flex min-h-11 items-center px-2 text-[0.9375rem] font-semibold max-[359px]:px-1 max-[359px]:text-sm decoration-ball decoration-[3px] underline-offset-8 hover:underline aria-[current]:underline sm:px-3 sm:text-base ${className}`}
            >
              {label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

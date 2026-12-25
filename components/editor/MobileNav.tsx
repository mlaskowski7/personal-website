"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { contactFile, experienceFile, projectsFile, readmeFile, skillsFile, type SiteFile } from "@/lib/files";

const ITEMS: { file: SiteFile; icon: IconName }[] = [
  { file: readmeFile, icon: "home" },
  { file: experienceFile, icon: "branch" },
  { file: projectsFile, icon: "code" },
  { file: skillsFile, icon: "layers" },
  { file: contactFile, icon: "mail" },
];

const isWithin = (pathname: string, path: string): boolean =>
  path === "/" ? pathname === "/" : pathname.startsWith(path);

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ file, icon }) => {
          const isActive = isWithin(pathname, file.path);
          return (
            <li key={file.path}>
              <Link
                href={file.path}
                aria-current={isActive ? "page" : undefined}
                className={`grid min-h-14 place-content-center justify-items-center gap-0.5 text-[0.6875rem] leading-4 ${
                  isActive ? "font-bold text-blue" : "text-muted"
                }`}
              >
                <Icon name={icon} />
                {file.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

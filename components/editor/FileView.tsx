import Link from "next/link";
import type { ReactNode } from "react";
import { findFile } from "@/lib/files";
import { sourceFor } from "@/lib/source";
import { FileLabel } from "./FileLabel";
import { ViewSwitcher } from "./ViewSwitcher";

interface FileViewProps {
  path: string;
  children: ReactNode;
}

export function FileView({ path, children }: FileViewProps) {
  const file = findFile(path);
  if (!file) return children;
  const isProject = path.startsWith("/projects/");
  const breadcrumbs = (
    <div className="flex min-w-0 items-center gap-2 text-sm text-muted">
      <Link href="/" className="hidden hover:text-ink hover:underline sm:block">mateusz-laskowski</Link>
      <span aria-hidden="true" className="hidden sm:block">/</span>
      {isProject && (
        <>
          <Link href="/projects" className="hidden hover:text-ink hover:underline sm:block">
            personal-projects
          </Link>
          <span aria-hidden="true" className="hidden sm:block">/</span>
        </>
      )}
      <span className="flex min-w-0 items-center gap-2 text-ink">
        <FileLabel file={file} />
      </span>
    </div>
  );
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <ViewSwitcher key={path} breadcrumbs={breadcrumbs} title={file.title} source={sourceFor(path)} language={file.language}>
        {children}
      </ViewSwitcher>
    </main>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { findFile, type SiteFile } from "@/lib/files";
import { closeTab, openTab, readServerTabs, readTabs, subscribeToTabs } from "@/lib/tabs";
import { FileIcon } from "./FileIcon";

const isFile = (file: SiteFile | undefined): file is SiteFile => file !== undefined;

export function EditorTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const activeRef = useRef<HTMLLIElement>(null);
  const storedPaths = useSyncExternalStore(subscribeToTabs, readTabs, readServerTabs);
  const paths = storedPaths.includes(pathname) ? storedPaths : [...storedPaths, pathname];
  const files = paths.map(findFile).filter(isFile);

  useEffect(() => {
    if (findFile(pathname)) openTab(pathname);
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  const close = (path: string) => {
    closeTab(path);
    if (path !== pathname) return;
    const index = paths.indexOf(path);
    router.push(paths[index + 1] ?? paths[index - 1] ?? "/");
  };

  const canClose = files.length > 1 || pathname !== "/";
  return (
    <nav aria-label="Open files" className="sticky top-title z-20 hidden h-tabs border-b border-line bg-panel lg:block">
      <ul className="flex h-full overflow-x-auto [scrollbar-width:none]">
        {files.map((file) => {
          const isActive = file.path === pathname;
          return (
            <li
              key={file.path}
              ref={isActive ? activeRef : undefined}
              className={`group flex shrink-0 items-center border-r border-line text-sm ${
                isActive ? "bg-editor shadow-[inset_0_2px_rgb(var(--blue))]" : "text-muted hover:text-ink"
              }`}
            >
              <Link href={file.path} aria-current={isActive ? "page" : undefined} className="flex h-full items-center gap-2 pl-4 pr-2 -outline-offset-2">
                <FileIcon icon={file.icon} />
                {file.name}
              </Link>
              <button
                type="button"
                aria-label={`Close ${file.name}`}
                disabled={!canClose}
                onClick={() => close(file.path)}
                className="mr-2 grid size-6 place-items-center rounded hover:bg-raised disabled:invisible"
              >
                <Icon name="close" className="size-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

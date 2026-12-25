"use client";

import type { SiteFile } from "@/lib/files";
import { useDisplayedFile } from "@/lib/typingFile";
import { FileIcon } from "./FileIcon";

export function FileLabel({ file }: { file: SiteFile }) {
  const { icon, name } = useDisplayedFile(file);
  return (
    <>
      <FileIcon icon={icon} />
      <span className="truncate">{name}</span>
    </>
  );
}

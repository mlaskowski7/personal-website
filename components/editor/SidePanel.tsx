"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { typingTestFile } from "@/lib/files";
import { openPalette } from "@/lib/palette";
import { Explorer } from "./Explorer";
import { HistoryPanel } from "./HistoryPanel";

type Panel = "explorer" | "history";

const PANELS: { id: Panel; label: string; icon: IconName }[] = [
  { id: "explorer", label: "Explorer", icon: "files" },
  { id: "history", label: "Career history", icon: "branch" },
];

const ITEM = "grid size-12 place-items-center hover:text-ink";
const ACTIVE = "text-ink shadow-[inset_-2px_0_rgb(var(--blue))]";

export function SidePanel() {
  const [openPanel, setOpenPanel] = useState<Panel | null>("explorer");
  const isPlaying = usePathname() === typingTestFile.path;
  return (
    <aside className="sticky top-title hidden h-[calc(100dvh-theme(spacing.title)-theme(spacing.status))] shrink-0 border-l border-line bg-panel lg:flex">
      {openPanel && (
        <div className="w-64 overflow-y-auto border-r border-line">
          {openPanel === "explorer" ? <Explorer /> : <HistoryPanel />}
        </div>
      )}
      <div className="flex w-12 flex-col text-muted">
        {PANELS.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={openPanel === id}
            onClick={() => setOpenPanel(openPanel === id ? null : id)}
            className={`${ITEM} ${openPanel === id ? ACTIVE : ""}`}
          >
            <Icon name={icon} className="size-6" />
          </button>
        ))}
        <button type="button" title="Search" aria-label="Search" onClick={openPalette} className={ITEM}>
          <Icon name="search" className="size-6" />
        </button>
        <Link href={typingTestFile.path} title="Typing test" aria-label="Typing test" className={`${ITEM} ${isPlaying ? ACTIVE : ""}`}>
          <Icon name="keyboard" className="size-6" />
        </Link>
      </div>
    </aside>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/Icon";
import { emailAddress } from "@/lib/constants";
import { closeOnBackdropClick } from "@/lib/dialog";
import { onPaletteOpen } from "@/lib/palette";
import { search, type SearchItem } from "@/lib/search";
import { readTheme, saveTheme } from "@/lib/theme";

const optionId = (index: number): string => `palette-option-${index}`;

const isPaletteShortcut = (event: globalThis.KeyboardEvent): boolean =>
  (event.metaKey || event.ctrlKey) && !event.shiftKey && ["k", "p"].includes(event.key.toLowerCase());

export function CommandPalette() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const results = useMemo(() => search(query), [query]);

  useEffect(() => {
    const open = () => {
      setQuery("");
      setActiveIndex(0);
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      open();
    };
    const stopListening = onPaletteOpen(open);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      stopListening();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const run = (item: SearchItem) => {
    dialogRef.current?.close();
    if (item.action === "toggle-theme") saveTheme(readTheme() === "dark" ? "light" : "dark");
    if (item.action === "copy-email") navigator.clipboard.writeText(emailAddress).catch(() => router.push("/contact"));
    if (!item.href) return;
    if (item.href.startsWith("https") || item.href.endsWith(".pdf")) window.open(item.href, "_blank", "noreferrer");
    else router.push(item.href);
  };

  const onInputKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length) {
      event.preventDefault();
      setActiveIndex((activeIndex + step + results.length) % results.length);
    }
    const active = results[activeIndex];
    if (event.key === "Enter" && active) {
      event.preventDefault();
      run(active);
    }
  };

  return (
    <dialog ref={dialogRef} aria-label="Search" className="palette" onClick={closeOnBackdropClick}>
      <div className="flex items-center gap-3 border-b border-line pl-4 pr-1">
        <Icon name="search" className="size-5 text-muted" />
        <input
          type="text"
          role="combobox"
          aria-label="Search files, jobs and skills"
          aria-expanded="true"
          aria-controls="palette-results"
          aria-activedescendant={results.length ? optionId(activeIndex) : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Try Terraform or 2nd place"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onInputKeyDown}
          className="h-12 min-w-0 grow bg-transparent text-base placeholder:text-muted focus:outline-none"
        />
        <button type="button" aria-label="Close search" onClick={() => dialogRef.current?.close()} className="icon-button">
          <Icon name="close" />
        </button>
      </div>
      <ul id="palette-results" role="listbox" aria-label="Results" className="max-h-[min(26rem,55dvh)] overflow-y-auto py-2">
        {results.map((item, index) => (
          <li
            key={item.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            onClick={() => run(item)}
            onPointerMove={() => setActiveIndex(index)}
            className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 px-4 text-sm ${index === activeIndex ? "bg-raised" : ""}`}
          >
            <span className="min-w-0 truncate">{item.label}</span>
            <span className="min-w-0 max-w-[50%] shrink-0 truncate text-xs text-muted">{item.detail}</span>
          </li>
        ))}
      </ul>
      <p role="status" className={results.length ? "sr-only" : "px-4 pb-6 text-sm"}>
        {results.length ? `${results.length} results` : `Nothing matches "${query}". Try a company, a language or a project.`}
      </p>
    </dialog>
  );
}

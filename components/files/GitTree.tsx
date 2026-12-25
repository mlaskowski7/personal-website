"use client";

import { useParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { BrandIcon } from "@/components/BrandIcon";
import { treeRows, type TreeRow } from "@/lib/gitTree";
import { TreeCard } from "./TreeCard";
import { TreeLines } from "./TreeLines";

const WIDE_SCREEN = "(min-width: 1024px)";
const TOP_BARS_HEIGHT = 144;
const BOTTOM_BAR_HEIGHT = 44;

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/** Keeps the card on screen while the page scrolls. A card taller than the screen stays with its row. */
const placeCard = (row: HTMLElement, card: HTMLElement) => {
  const rowTop = row.getBoundingClientRect().top;
  const lowestTop = window.innerHeight - BOTTOM_BAR_HEIGHT - card.offsetHeight;
  const top = Math.max(TOP_BARS_HEIGHT, Math.min(rowTop, lowestTop));
  card.style.top = lowestTop < TOP_BARS_HEIGHT ? "0px" : `${top - rowTop}px`;
};

const useLinkedRow = (): string => {
  // Next.js returns new params on every navigation, so the hash is read again after a client navigation.
  useParams();
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => ""
  );
};

interface RowProps {
  row: TreeRow;
  isLast: boolean;
  isActive: boolean;
  activeEntryId?: string;
  onToggle: () => void;
  onHover: () => void;
}

function Row({ row, isLast, isActive, activeEntryId, onToggle, onHover }: RowProps) {
  const rowRef = useRef<HTMLLIElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { id, kind, date, entry, pullRequest } = row;
  const isMerge = kind === "merge";

  useLayoutEffect(() => {
    const row = rowRef.current;
    const card = cardRef.current;
    if (!isActive || !row || !card) return;
    const place = () => placeCard(row, card);
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [isActive]);

  const hoverWithMouse = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && window.matchMedia(WIDE_SCREEN).matches) onHover();
  };

  const button = (
    <button
      type="button"
      aria-expanded={isActive}
      onClick={onToggle}
      className={`flex w-full items-start gap-3 rounded-md py-2.5 pl-24 pr-3 text-left leading-7 ${isActive ? "bg-raised/60" : ""}`}
    >
      {!isMerge && entry.icon && <BrandIcon src={entry.icon} className="mt-0.5 size-6" />}
      <span className="flex min-w-0 grow flex-wrap justify-between gap-x-4">
        <span className={isMerge ? "text-sm leading-7 text-muted" : "font-semibold"}>
          {isMerge ? `Merge pull request #${pullRequest}` : entry.label}
        </span>
        <span className={`text-sm leading-7 ${entry.isCurrent ? "text-green" : "text-muted"}`}>
          {isMerge ? monthYear.format(new Date(date)) : entry.dates}
        </span>
      </span>
    </button>
  );

  return (
    <li ref={rowRef} id={id} className={`relative ${kind === "commit" ? "" : "min-h-16"}`} onPointerEnter={hoverWithMouse} onPointerMove={hoverWithMouse}>
      <TreeLines row={row} isLast={isLast} isActive={isActive} activeEntryId={activeEntryId} />
      {isMerge ? button : <h2>{button}</h2>}
      {(isActive || !isMerge) && (
        <div
          ref={cardRef}
          className={`tree-card max-lg:!top-0 max-lg:relative max-lg:pb-4 max-lg:pl-24 lg:absolute lg:left-full lg:z-10 lg:w-[85%] lg:pl-5 ${isActive ? "" : "hidden"}`}
        >
          <TreeCard row={row} />
        </div>
      )}
    </li>
  );
}

export function GitTree() {
  const linkedRow = useLinkedRow();
  const movedOnLink = useRef<string>();
  const [hovered, setHovered] = useState<{ linkedRow: string; row: string }>();
  const [choice, setChoice] = useState<{ linkedRow: string; row?: string }>();
  const chosenRow = choice?.linkedRow === linkedRow ? choice.row : linkedRow;
  const activeRow = hovered?.linkedRow === linkedRow ? hovered.row : chosenRow;
  const activeEntryId = treeRows.find(({ id }) => id === activeRow)?.entry.id;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setHovered(undefined);
      setChoice({ linkedRow });
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [linkedRow]);

  const hover = (row: string) => {
    // A linked entry can load under a resting pointer, and must stay open until the pointer moves.
    if (movedOnLink.current === linkedRow && activeRow !== row) setHovered({ linkedRow, row });
  };

  return (
    <ol
      className="lg:w-[54%]"
      onPointerMoveCapture={() => {
        movedOnLink.current = linkedRow;
      }}
      onPointerLeave={() => setHovered(undefined)}
    >
      {treeRows.map((row, index) => (
        <Row
          key={row.id}
          row={row}
          isLast={index === treeRows.length - 1}
          isActive={row.id === activeRow}
          activeEntryId={activeEntryId}
          onToggle={() => setChoice({ linkedRow, row: chosenRow === row.id ? undefined : row.id })}
          onHover={() => hover(row.id)}
        />
      ))}
    </ol>
  );
}

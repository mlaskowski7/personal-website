"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { careerGraph } from "@/lib/careerGraph";
import type { HistoryEntry } from "@/lib/history";

const { width, height, mainY, axisY, branches, commits, years } = careerGraph;
const TRACK_STROKE = { work: "rgb(var(--blue))", study: "rgb(var(--orange))" };
const TRACK_TEXT = { work: "text-blue", study: "text-orange" };
const CARD_WIDTH = 320;
const COMMITS_ID = "commits";

interface Hovered {
  id: string;
  entries: HistoryEntry[];
  left: number;
  top: number;
}

function HoverCard({ entries, left, top }: Hovered) {
  const [first] = entries;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 rounded-md border border-control bg-panel px-4 py-3 text-sm leading-6 shadow-lg"
      style={{ left, top, width: CARD_WIDTH }}
    >
      {entries.length > 1 ? (
        <>
          <p className="font-bold">
            {entries.length} certificates, {first.dates}
          </p>
          <ul>
            {entries.map(({ id, organisation }) => (
              <li key={id}>{organisation}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="font-bold">{first.organisation}</p>
          <p>{first.title}</p>
          <p className="text-muted">{first.dates}</p>
          {first.details[0] && <p className="mt-1.5 line-clamp-4">{first.details[0]}</p>}
        </>
      )}
    </div>
  );
}

export function CareerGraph() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<Hovered>();

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHovered(undefined);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const show = (id: string, entries: HistoryEntry[], x: number, y: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const furthestLeft = Math.max(0, scroller.clientWidth - CARD_WIDTH);
    setHovered({ id, entries, left: Math.min(Math.max(0, x - scroller.scrollLeft), furthestLeft), top: y + 16 });
  };
  const handlersFor = (id: string, entries: HistoryEntry[], x: number, y: number) => ({
    onMouseEnter: () => show(id, entries, x, y),
    onMouseLeave: () => setHovered(undefined),
    onFocus: () => show(id, entries, x, y),
    onBlur: () => setHovered(undefined),
  });
  const fade = (id: string) => `transition-opacity duration-150 ${hovered && hovered.id !== id ? "opacity-25" : ""}`;

  return (
    <nav aria-label="Career graph" className="relative">
      <div ref={scrollerRef} className="overflow-x-auto" onScroll={() => setHovered(undefined)}>
        <div className="relative" style={{ width, height }}>
          <svg aria-hidden="true" width={width} height={height} className="absolute inset-0" fill="none">
            {years.map(({ year, x }) => (
              <g key={year}>
                <path d={`M${x} 0V${axisY}`} stroke="rgb(var(--border))" />
                <text x={x} y={axisY + 20} textAnchor="middle" className="fill-muted text-xs">
                  {year}
                </text>
              </g>
            ))}
            <path d={`M0 ${mainY}H${width}`} stroke="rgb(var(--muted))" strokeWidth="2.5" />
            <text x="0" y={mainY - 10} className="fill-muted text-xs">
              main
            </text>
            {branches.map(({ entry, endX, y, path }) => (
              <g key={entry.id} className={fade(entry.id)} stroke={TRACK_STROKE[entry.track]} strokeWidth="2.5">
                <path d={path} />
                {entry.isCurrent && <circle cx={endX} cy={y} r="4" fill={TRACK_STROKE[entry.track]} />}
              </g>
            ))}
          </svg>
          {branches.map(({ entry, startX, endX, y }) => (
            <Link
              key={entry.id}
              href={`/experience#${entry.id}`}
              aria-label={`${entry.label}, ${entry.title}, ${entry.dates}`}
              className={`absolute flex h-8 items-start whitespace-nowrap pl-4 text-xs font-semibold leading-5 ${TRACK_TEXT[entry.track]} ${fade(entry.id)}`}
              style={{ left: startX, top: y - 24, minWidth: endX - startX }}
              {...handlersFor(entry.id, [entry], startX, y)}
            >
              {entry.label}
            </Link>
          ))}
          {commits.map(({ entries, x }) => {
            const [first] = entries;
            const isGroup = entries.length > 1;
            const id = `commit-${first.id}`;
            return (
              <Link
                key={id}
                href={`/experience#${isGroup ? COMMITS_ID : first.id}`}
                aria-label={isGroup ? `${entries.length} certificates, ${first.dates}` : `${first.organisation}, ${first.dates}`}
                className={`absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${fade(id)}`}
                style={{ left: x, top: mainY }}
                {...handlersFor(id, entries, x, mainY)}
              >
                <span
                  className={`grid place-items-center rounded-full border-2 border-muted bg-editor text-xs font-bold leading-none ${
                    isGroup ? "size-5" : "size-3"
                  }`}
                >
                  {isGroup && entries.length}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
      {hovered && <HoverCard {...hovered} />}
    </nav>
  );
}

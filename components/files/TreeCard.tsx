import { Icon } from "@/components/Icon";
import { about } from "@/lib/constants";
import type { TreeRow } from "@/lib/gitTree";
import type { HistoryEntry } from "@/lib/history";
import { HighlightTechs } from "./HighlightTechs";

function PullRequestHeader({ entry, number }: { entry: HistoryEntry; number: number }) {
  const { title, organisation, dates, location, isCurrent } = entry;
  return (
    <>
      <p className="font-bold">
        {title} <span className="font-normal text-muted">#{number}</span>
      </p>
      <p>{organisation}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm leading-7 text-muted">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold leading-6 ${
            isCurrent ? "border-green text-green" : "border-purple text-purple"
          }`}
        >
          <Icon name="branch" className="size-3.5" />
          {isCurrent ? "Open" : "Merged"}
        </span>
        <span>{dates}</span>
        {location && <span>{location}</span>}
      </p>
    </>
  );
}

function CommitHeader({ entry }: { entry: HistoryEntry }) {
  return (
    <>
      <p className="text-sm leading-6 text-muted">
        <span className="text-orange">commit {entry.hash}</span>
        <br />
        Author: {about.name}
        <br />
        Date: {entry.dates}
      </p>
      <p className="mt-2 font-bold">{entry.organisation}</p>
      <p>{entry.title}</p>
    </>
  );
}

export function TreeCard({ row }: { row: TreeRow }) {
  const { entry, pullRequest } = row;
  const { details, techs, link, organisation } = entry;
  return (
    <div className="rounded-md border border-control bg-panel px-4 py-3.5 shadow-lg">
      {pullRequest ? <PullRequestHeader entry={entry} number={pullRequest} /> : <CommitHeader entry={entry} />}
      {details.length > 0 && (
        <ul className="mt-2.5 space-y-1.5 border-t border-line pt-2.5 text-sm leading-6">
          {details.map((detail) => (
            <li key={detail} className={details.length > 1 ? "relative pl-5" : undefined}>
              {details.length > 1 && <span aria-hidden="true" className="absolute left-0 text-muted">-</span>}
              <HighlightTechs text={detail} techs={techs} />
            </li>
          ))}
        </ul>
      )}
      {link && (
        <a href={link.href} target="_blank" rel="noreferrer" className="text-action mt-1.5 inline-flex min-h-8 items-center text-sm max-lg:min-h-11">
          {link.label}
          {!link.label.includes(organisation) && <span className="sr-only">, {organisation}</span>}
        </a>
      )}
    </div>
  );
}

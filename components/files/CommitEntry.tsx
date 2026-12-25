import { BrandIcon } from "@/components/BrandIcon";
import type { GraphRow } from "@/lib/gitGraph";
import { BRANCH_TEXT } from "./branchText";
import { GitGraph } from "./GitGraph";
import { HighlightTechs } from "./HighlightTechs";

export function CommitEntry({ row, isLast }: { row: GraphRow; isLast: boolean }) {
  const { entry, branch } = row;
  const isShort = entry.details.length === 0;
  return (
    <li id={entry.id} className="commit relative pl-[4.75rem]">
      <GitGraph row={row} isLast={isLast} />
      <article className={`commit-body rounded-md pt-3.5 sm:px-3 ${isShort ? "pb-3" : "pb-9"}`}>
        <div className="flex items-start gap-3">
          {entry.icon && <BrandIcon src={entry.icon} className="mt-0.5 size-6 shrink-0" />}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3">
            <h2 className="text-lg font-bold">{entry.organisation}</h2>
            {entry.isCurrent && branch && <span className={`text-sm ${BRANCH_TEXT[branch.color]}`}>current</span>}
          </div>
        </div>
        {!isShort && <p className="font-semibold">{entry.title}</p>}
        <p className="text-sm leading-7 text-muted">
          {isShort && `${entry.title}, `}
          {entry.dates}
          {entry.location && `, ${entry.location}`}
        </p>
        {entry.details.length > 0 && (
          <ul className="mt-2 rounded border-l-2 border-green bg-green/[0.07] py-1.5">
            {entry.details.map((detail) => (
              <li key={detail} className="relative py-0.5 pl-7 pr-3">
                <span aria-hidden="true" className="absolute left-2.5 text-green">+</span>
                <HighlightTechs text={detail} techs={entry.techs} />
              </li>
            ))}
          </ul>
        )}
        {entry.link && (
          <a href={entry.link.href} target="_blank" rel="noreferrer" className="text-action mt-1.5 inline-flex min-h-8 items-center text-sm">
            {entry.link.label}
            {!entry.link.label.includes(entry.organisation) && <span className="sr-only">, {entry.organisation}</span>}
          </a>
        )}
      </article>
    </li>
  );
}

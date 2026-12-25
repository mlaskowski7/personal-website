import { BrandIcon } from "@/components/BrandIcon";
import type { HistoryRow } from "@/lib/history";
import { BRANCH_TEXT, GitGraph } from "./GitGraph";
import { HighlightTechs } from "./HighlightTechs";

export function CommitEntry({ row }: { row: HistoryRow }) {
  return (
    <li id={row.id} className="commit relative pl-[4.75rem]">
      <GitGraph row={row} />
      <article className="commit-body rounded-md pb-9 pt-3.5 sm:px-3">
        <div className="flex flex-wrap items-center gap-x-3">
          {row.icon && <BrandIcon src={row.icon} className="size-6" />}
          <h2 className="text-lg font-bold">{row.organisation}</h2>
          {row.isCurrent && <span className={`text-sm ${BRANCH_TEXT[row.branch]}`}>current</span>}
        </div>
        <p className="font-semibold">{row.title}</p>
        <p className="text-sm leading-7 text-muted">
          {row.dates}
          {row.location && `, ${row.location}`}
        </p>
        {row.details.length > 0 && (
          <ul className="mt-2 rounded border-l-2 border-green bg-green/[0.07] py-1.5">
            {row.details.map((detail) => (
              <li key={detail} className="relative py-0.5 pl-7 pr-3">
                <span aria-hidden="true" className="absolute left-2.5 text-green">+</span>
                <HighlightTechs text={detail} techs={row.techs} />
              </li>
            ))}
          </ul>
        )}
        {row.link && (
          <a href={row.link.href} target="_blank" rel="noreferrer" className="text-action mt-1.5 inline-flex min-h-8 items-center text-sm">
            {row.link.label}
            {row.link.label.includes("GitHub") && <span className="sr-only">, {row.title}</span>}
          </a>
        )}
      </article>
    </li>
  );
}

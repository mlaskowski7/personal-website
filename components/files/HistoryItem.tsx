import { BrandIcon } from "@/components/BrandIcon";
import type { HistoryEntry } from "@/lib/history";
import { HighlightTechs } from "./HighlightTechs";

export function HistoryItem({ entry }: { entry: HistoryEntry }) {
  const { id, icon, organisation, title, dates, location, isCurrent, details, techs, link } = entry;
  return (
    <li id={id} className="commit">
      <article className="commit-body grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 rounded-md sm:grid-cols-[1.75rem_minmax(0,1fr)_auto]">
        {icon && <BrandIcon src={icon} className="size-7" />}
        <div className="col-start-2">
          <h3 className="font-bold">{organisation}</h3>
          <p>
            {title}
            {location && <span className="text-muted">, {location}</span>}
          </p>
        </div>
        <p className={`text-sm leading-7 max-sm:col-start-2 ${isCurrent ? "text-green" : "text-muted"}`}>{dates}</p>
        <div className="col-start-2 max-w-[44rem] sm:col-end-4">
          {details.length > 0 && (
            <ul className="mt-2">
              {details.map((detail) => (
                <li key={detail} className="relative pl-6">
                  <span aria-hidden="true" className="absolute left-0 text-green">+</span>
                  <HighlightTechs text={detail} techs={techs} />
                </li>
              ))}
            </ul>
          )}
          {link && (
            <a href={link.href} target="_blank" rel="noreferrer" className="text-action inline-flex min-h-7 items-center text-sm max-sm:min-h-11">
              {link.label}
              {!link.label.includes(organisation) && <span className="sr-only">, {organisation}</span>}
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

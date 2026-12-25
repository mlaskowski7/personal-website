import type { GraphRow } from "@/lib/gitGraph";
import { BRANCH_TEXT } from "./branchText";
import { GitGraph } from "./GitGraph";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export function MergeEntry({ row }: { row: GraphRow }) {
  const { branch, entry } = row;
  if (!branch || !entry.endDate) return null;
  return (
    <li className="relative min-h-14 pb-7 pl-[4.75rem] text-sm leading-7 text-muted">
      <GitGraph row={row} isLast={false} />
      <p className="sm:px-3">
        Merged <span className={BRANCH_TEXT[branch.color]}>{entry.id}</span> in {monthYear.format(new Date(entry.endDate))}
      </p>
    </li>
  );
}

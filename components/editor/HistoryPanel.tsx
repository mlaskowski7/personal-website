import Link from "next/link";
import { history } from "@/lib/history";

export function HistoryPanel() {
  return (
    <nav aria-label="Career history">
      <h2 className="px-4 pb-1 pt-3 text-sm font-bold">Career history</h2>
      <ol className="pb-4">
        {history.map((entry) => (
          <li key={entry.id}>
            <Link href={`/experience#${entry.id}`} className="block px-4 py-2 text-sm leading-5 hover:bg-raised/60">
              <span className="flex items-baseline gap-2">
                <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${entry.isCurrent ? "bg-green" : "border border-control"}`} />
                <span>{entry.organisation}</span>
              </span>
              <span className="block pl-4 text-xs leading-5 text-muted">{entry.title}</span>
              <span className="block pl-4 text-xs leading-5 text-muted">{entry.dates}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

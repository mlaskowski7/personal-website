import { historyWithCertificates, type HistoryEntry } from "./history";

const BRANCH_COLORS = ["blue", "purple", "green", "orange", "cyan"] as const;

export type BranchColor = (typeof BRANCH_COLORS)[number];

/** lane 0 is main */
export interface BranchLine {
  id: string;
  lane: number;
  color: BranchColor;
}

export interface TreeRow {
  id: string;
  kind: "start" | "merge" | "commit";
  date: string;
  entry: HistoryEntry;
  /** the line that starts or merges here */
  branch?: BranchLine;
  pullRequest?: number;
  /** open lines just after this moment */
  above: BranchLine[];
  /** open lines just before this moment */
  below: BranchLine[];
}

interface TreeEvent {
  kind: TreeRow["kind"];
  date: string;
  entry: HistoryEntry;
}

const STILL_OPEN = "9999-12";

const endOf = ({ endDate, isCurrent }: HistoryEntry): string => (isCurrent || !endDate ? STILL_OPEN : endDate);

const periods = historyWithCertificates.filter(({ isPeriod }) => isPeriod);

const overlaps = (a: HistoryEntry, b: HistoryEntry): boolean => a.startDate < endOf(b) && b.startDate < endOf(a);

/** Works from the newest entry back, which keeps the longest lines on the outside and avoids most crossings. */
const assignLines = (entries: HistoryEntry[]): Map<string, BranchLine> => {
  const placed: { entry: HistoryEntry; line: BranchLine }[] = [];
  for (const entry of entries) {
    const parallel = placed.filter((other) => overlaps(entry, other.entry)).map(({ line }) => line);
    let lane = 1;
    while (parallel.some((line) => line.lane === lane)) lane += 1;
    const nextInLane = placed.findLast(({ line }) => line.lane === lane)?.line.color;
    const color = BRANCH_COLORS.find(
      (candidate) => candidate !== nextInLane && parallel.every((line) => line.color !== candidate)
    );
    placed.push({ entry, line: { id: entry.id, lane, color: color ?? BRANCH_COLORS[0] } });
  }
  return new Map(placed.map(({ entry, line }) => [entry.id, line]));
};

const lines = assignLines(periods);

const pullRequestOf = (entry: HistoryEntry): number => periods.length - periods.indexOf(entry);

const toEvents = (entry: HistoryEntry): TreeEvent[] => {
  if (!entry.isPeriod) return [{ kind: "commit", date: entry.startDate, entry }];
  const start: TreeEvent = { kind: "start", date: entry.startDate, entry };
  return endOf(entry) === STILL_OPEN ? [start] : [start, { kind: "merge", date: endOf(entry), entry }];
};

// A job that ends in the month another one starts merges first, so the next line can take its lane.
const ORDER_IN_MONTH: TreeRow["kind"][] = ["merge", "commit", "start"];

const oldestFirst = (a: TreeEvent, b: TreeEvent): number =>
  a.date.localeCompare(b.date) || ORDER_IN_MONTH.indexOf(a.kind) - ORDER_IN_MONTH.indexOf(b.kind);

const buildTree = (entries: HistoryEntry[]): TreeRow[] => {
  let open: BranchLine[] = [];
  const rows = entries
    .flatMap(toEvents)
    .sort(oldestFirst)
    .map(({ kind, date, entry }): TreeRow => {
      const below = open;
      const branch = lines.get(entry.id);
      if (!branch) return { id: entry.id, kind, date, entry, above: below, below };
      open = kind === "start" ? [...below, branch] : below.filter(({ id }) => id !== branch.id);
      const id = kind === "merge" ? `${entry.id}-merged` : entry.id;
      return { id, kind, date, entry, branch, pullRequest: pullRequestOf(entry), above: open, below };
    });
  return rows.reverse();
};

export const treeRows: TreeRow[] = buildTree(historyWithCertificates);

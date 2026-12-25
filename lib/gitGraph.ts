import { historyWithCertificates, type HistoryEntry } from "./history";

const BRANCH_COLORS = ["orange", "blue", "purple", "green", "cyan"] as const;

export type BranchColor = (typeof BRANCH_COLORS)[number];

/** lane 0 is main */
export interface BranchLine {
  id: string;
  lane: number;
  color: BranchColor;
}

export interface GraphRow {
  kind: "start" | "merge" | "commit";
  entry: HistoryEntry;
  /** the branch that starts or merges here */
  branch?: BranchLine;
  /** open branches just after this moment */
  above: BranchLine[];
  /** open branches just before this moment */
  below: BranchLine[];
}

interface GraphEvent {
  kind: GraphRow["kind"];
  date: string;
  entry: HistoryEntry;
}

const toEvents = (entry: HistoryEntry): GraphEvent[] => {
  const { startDate, endDate, isPeriod, isCurrent } = entry;
  if (!isPeriod) return [{ kind: "commit", date: startDate, entry }];
  const start: GraphEvent = { kind: "start", date: startDate, entry };
  return endDate && !isCurrent ? [start, { kind: "merge", date: endDate, entry }] : [start];
};

// A job that ends in the month another one starts merges first, so the new branch can take its lane.
const ORDER_IN_MONTH: GraphRow["kind"][] = ["merge", "commit", "start"];

const oldestFirst = (a: GraphEvent, b: GraphEvent): number =>
  a.date.localeCompare(b.date) || ORDER_IN_MONTH.indexOf(a.kind) - ORDER_IN_MONTH.indexOf(b.kind);

const openBranch = (id: string, open: BranchLine[], earlier: BranchLine[]): BranchLine => {
  const isFreeLane = (lane: number) => open.every((branch) => branch.lane !== lane);
  let lane = 1;
  while (!isFreeLane(lane)) lane += 1;
  const lastUse = (color: BranchColor) => earlier.findLastIndex((branch) => branch.color === color);
  const [color] = BRANCH_COLORS.filter((candidate) => open.every((branch) => branch.color !== candidate)).sort(
    (a, b) => lastUse(a) - lastUse(b)
  );
  return { id, lane, color: color ?? BRANCH_COLORS[0] };
};

const buildGraph = (entries: HistoryEntry[]): GraphRow[] => {
  const started: BranchLine[] = [];
  let open: BranchLine[] = [];
  const rows = entries
    .flatMap(toEvents)
    .sort(oldestFirst)
    .map(({ kind, entry }): GraphRow => {
      const below = open;
      if (kind === "commit") return { kind, entry, above: below, below };
      if (kind === "merge") {
        open = below.filter(({ id }) => id !== entry.id);
        return { kind, entry, branch: below.find(({ id }) => id === entry.id), above: open, below };
      }
      const branch = openBranch(entry.id, below, started);
      started.push(branch);
      open = [...below, branch];
      return { kind, entry, branch, above: open, below };
    });
  return rows.reverse();
};

export const graphRows: GraphRow[] = buildGraph(historyWithCertificates);

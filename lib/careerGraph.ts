import { historyWithCertificates, type HistoryEntry } from "./history";

const MONTH_WIDTH = 15.5;
const LANE_HEIGHT = 44;
const TOP_SPACE = 28;
const AXIS_HEIGHT = 34;
const LEFT_SPACE = 56;
const RIGHT_SPACE = 36;
const CURVE_WIDTH = 16;

export interface GraphBranch {
  entry: HistoryEntry;
  startX: number;
  endX: number;
  y: number;
  path: string;
}

export interface GraphCommit {
  entries: HistoryEntry[];
  x: number;
}

const periods = historyWithCertificates.filter(({ isPeriod }) => isPeriod);
const moments = historyWithCertificates.filter(({ isPeriod }) => !isPeriod);

const monthIndex = (date: string): number => {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + month - 1;
};

const firstMonth = Math.min(...historyWithCertificates.map(({ startDate }) => monthIndex(startDate)));
const currentMonth = monthIndex(new Date().toISOString());

const endMonth = ({ endDate, isCurrent }: HistoryEntry): number =>
  isCurrent || !endDate ? currentMonth + 1 : monthIndex(endDate);

const monthX = (month: number): number => LEFT_SPACE + (month - firstMonth) * MONTH_WIDTH;

/** The latest branches sit closest to main, so few branches have to cross another one. */
const assignLanes = (entries: HistoryEntry[]): Map<string, number> => {
  const lanes: HistoryEntry[][] = [];
  const laneOf = new Map<string, number>();
  for (const entry of entries) {
    const free = lanes.findIndex((lane) => lane.every((later) => monthIndex(later.startDate) >= endMonth(entry)));
    const lane = free === -1 ? lanes.length : free;
    lanes[lane] = [...(lanes[lane] ?? []), entry];
    laneOf.set(entry.id, lane + 1);
  }
  return laneOf;
};

const workLanes = assignLanes(periods.filter(({ track }) => track === "work"));
const studyLanes = assignLanes(periods.filter(({ track }) => track === "study"));

const mainY = TOP_SPACE + Math.max(...workLanes.values()) * LANE_HEIGHT;
const axisY = mainY + Math.max(...studyLanes.values()) * LANE_HEIGHT + 20;

const toBranch = (entry: HistoryEntry): GraphBranch => {
  const lane = entry.track === "work" ? -(workLanes.get(entry.id) ?? 0) : (studyLanes.get(entry.id) ?? 0);
  const y = mainY + lane * LANE_HEIGHT;
  const startX = monthX(monthIndex(entry.startDate));
  const endX = monthX(endMonth(entry));
  const fork = `M${startX} ${mainY}C${startX + CURVE_WIDTH / 2} ${mainY} ${startX} ${y} ${startX + CURVE_WIDTH} ${y}`;
  const merge = `H${endX - CURVE_WIDTH}C${endX} ${y} ${endX - CURVE_WIDTH / 2} ${mainY} ${endX} ${mainY}`;
  return { entry, startX, endX, y, path: fork + (entry.isCurrent ? `H${endX}` : merge) };
};

const toCommits = (entries: HistoryEntry[]): GraphCommit[] =>
  [...new Set(entries.map(({ startDate }) => startDate))].map((date) => ({
    entries: entries.filter(({ startDate }) => startDate === date),
    x: monthX(monthIndex(date)),
  }));

const yearTicks = (): { year: number; x: number }[] => {
  const firstYear = Math.ceil(firstMonth / 12);
  const lastYear = Math.floor(currentMonth / 12);
  return Array.from({ length: lastYear - firstYear + 1 }, (_, index) => ({
    year: firstYear + index,
    x: monthX((firstYear + index) * 12),
  }));
};

export const careerGraph = {
  width: monthX(currentMonth + 1) + RIGHT_SPACE,
  height: axisY + AXIS_HEIGHT,
  mainY,
  axisY,
  branches: periods.map(toBranch),
  commits: toCommits(moments),
  years: yearTicks(),
};

export const branchEntries = periods;
export const commitEntries = moments;

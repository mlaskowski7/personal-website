import { activities, educationData, experienceData, type Tech } from "./constants";
import { entryId } from "./skills";

export const BRANCHES = ["studies", "work", "startup-founders-stars", "eloelo.ai"] as const;

export type Branch = (typeof BRANCHES)[number];

const SIDE_BRANCHES: Record<string, Branch> = {
  "Startup Founders Stars": "startup-founders-stars",
  "eloelo.ai": "eloelo.ai",
};

export interface HistoryEntry {
  id: string;
  hash: string;
  branch: Branch;
  title: string;
  organisation: string;
  dates: string;
  startDate: string;
  icon?: string;
  isCurrent: boolean;
  location?: string;
  link?: { label: string; href: string };
  details: string[];
  techs: Tech[];
}

export interface HistoryRow extends HistoryEntry {
  /** branches whose line continues above this entry */
  above: Branch[];
  /** branches whose line continues below this entry */
  below: Branch[];
  /** true when the branch starts at this entry */
  startsBranch: boolean;
}

const HASH_LENGTH = 7;

export const shortHash = (text: string): string => {
  let hash = 5381;
  for (const character of text) hash = (hash * 33 + character.charCodeAt(0)) >>> 0;
  return hash.toString(16).padStart(HASH_LENGTH, "0").slice(0, HASH_LENGTH);
};

const jobEntries: HistoryEntry[] = experienceData.map((job) => ({
  id: entryId(job.company_name),
  hash: shortHash(job.title + job.company_name),
  branch: SIDE_BRANCHES[job.company_name] ?? "work",
  title: job.title,
  organisation: job.company_name,
  dates: job.date,
  startDate: job.startDate,
  icon: job.icon,
  isCurrent: Boolean(job.current),
  location: job.location,
  link: job.website ? { label: `Visit ${job.company_name}`, href: job.website } : undefined,
  details: job.bullets,
  techs: job.techRelated,
}));

const activityEntries: HistoryEntry[] = activities.map((activity) => ({
  id: entryId(activity.title),
  hash: shortHash(activity.title + activity.context),
  branch: "studies",
  title: activity.context,
  organisation: activity.title,
  dates: activity.date,
  startDate: activity.sortDate,
  icon: activity.icon,
  isCurrent: false,
  link: activity.repoLink ? { label: "View code on GitHub", href: activity.repoLink } : undefined,
  details: [activity.description],
  techs: activity.techUsed ?? [],
}));

const thisMonth = new Date().toISOString().slice(0, "YYYY-MM".length);

const studyEntries: HistoryEntry[] = educationData.map((study) => ({
  id: entryId(study.school),
  hash: shortHash(study.degree + study.school),
  branch: "studies",
  title: study.degree,
  organisation: study.school,
  dates: study.date,
  startDate: study.startDate,
  icon: study.icon,
  isCurrent: study.endDate >= thisMonth,
  details: study.detail ? [study.detail] : [],
  techs: study.techRelated ?? [],
}));

const newestFirst = (a: HistoryEntry, b: HistoryEntry): number =>
  b.startDate.localeCompare(a.startDate);

const withBranchLines = (entries: HistoryEntry[]): HistoryRow[] =>
  entries.map((entry, index) => {
    const hasStartedBy = (from: number) => (branch: Branch) =>
      entries.slice(from).some((other) => other.branch === branch);
    const below = BRANCHES.filter(hasStartedBy(index + 1));
    return {
      ...entry,
      above: BRANCHES.filter(hasStartedBy(index)),
      below,
      startsBranch: !below.includes(entry.branch),
    };
  });

export const history: HistoryRow[] = withBranchLines(
  [...jobEntries, ...activityEntries, ...studyEntries].sort(newestFirst)
);

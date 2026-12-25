import { activities, certifications, educationData, experienceData, type Tech } from "./constants";
import { entryId } from "./skills";

export interface HistoryEntry {
  id: string;
  hash: string;
  title: string;
  organisation: string;
  dates: string;
  startDate: string;
  endDate?: string;
  /** periods are branches, single moments are commits on main */
  isPeriod: boolean;
  track: "work" | "study";
  /** short name for the graph */
  label: string;
  icon?: string;
  isCurrent: boolean;
  location?: string;
  link?: { label: string; href: string };
  details: string[];
  techs: Tech[];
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
  title: job.title,
  organisation: job.company_name,
  dates: job.date,
  startDate: job.startDate,
  endDate: job.endDate,
  isPeriod: true,
  track: "work",
  label: job.company_name,
  isCurrent: Boolean(job.current),
  icon: job.icon,
  location: job.location,
  link: job.website ? { label: `Visit ${job.company_name}`, href: job.website } : undefined,
  details: job.bullets,
  techs: job.techRelated,
}));

const activityEntries: HistoryEntry[] = activities.map((activity) => ({
  id: entryId(activity.title),
  hash: shortHash(activity.title + activity.context),
  title: activity.context,
  organisation: activity.title,
  dates: activity.date,
  startDate: activity.sortDate,
  endDate: activity.endDate,
  isPeriod: Boolean(activity.endDate),
  track: "study",
  label: activity.shortName ?? activity.title,
  isCurrent: false,
  icon: activity.icon,
  link: activity.repoLink ? { label: "View code on GitHub", href: activity.repoLink } : undefined,
  details: [activity.description],
  techs: activity.techUsed ?? [],
}));

const thisMonth = new Date().toISOString().slice(0, "YYYY-MM".length);

const studyEntries: HistoryEntry[] = educationData.map((study) => ({
  id: entryId(study.school),
  hash: shortHash(study.degree + study.school),
  title: study.degree,
  organisation: study.school,
  dates: study.date,
  startDate: study.startDate,
  endDate: study.endDate,
  isPeriod: true,
  track: "study",
  label: study.shortName,
  isCurrent: study.endDate >= thisMonth,
  icon: study.icon,
  details: study.detail ? [study.detail] : [],
  techs: study.techRelated ?? [],
}));

const LAST_MONTH = "12";

const certificateEntries: HistoryEntry[] = certifications.map((certificate) => ({
  id: entryId(certificate.name),
  hash: shortHash(certificate.name + certificate.issuer),
  title: certificate.issuer,
  organisation: certificate.name,
  dates: certificate.period?.date ?? certificate.year,
  startDate: certificate.period?.startDate ?? `${certificate.year}-${LAST_MONTH}`,
  endDate: certificate.period?.endDate,
  isPeriod: Boolean(certificate.period),
  track: "study",
  label: certificate.period?.label ?? certificate.name,
  isCurrent: false,
  icon: certificate.icon,
  link: certificate.verifyLink ? { label: "View certificate", href: certificate.verifyLink } : undefined,
  details: certificate.period ? [certificate.description] : [],
  techs: [],
}));

const newestFirst = (a: HistoryEntry, b: HistoryEntry): number =>
  b.startDate.localeCompare(a.startDate);

export const history: HistoryEntry[] = [...jobEntries, ...activityEntries, ...studyEntries].sort(newestFirst);

export const historyWithCertificates: HistoryEntry[] = [...history, ...certificateEntries].sort(newestFirst);

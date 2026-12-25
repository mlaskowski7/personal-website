import { educationData, experienceData, type Tech } from "./constants";
import { laneId } from "./skills";

const MIN_TICK_DISTANCE_TO_NOW = 7;

export interface Lane {
  id: string;
  name: string;
  role: string;
  dates: string;
  icon: string;
  isCurrent: boolean;
  location?: string;
  website?: string;
  bullets: string[];
  techs: Tech[];
  /** percentages along the axis */
  bar: { left: number; width: number };
}

const monthIndex = (yearMonth: string): number => {
  const [year, month] = yearMonth.split("-").map(Number);
  return year * 12 + month - 1;
};

const toYearMonth = (date: Date): string => `${date.getFullYear()}-${date.getMonth() + 1}`;

const axisStart = Math.min(
  ...[...experienceData, ...educationData].map(({ startDate }) => monthIndex(startDate))
);

const axisEndFor = (today: Date): number =>
  1 +
  Math.max(
    monthIndex(toYearMonth(today)),
    ...educationData.map(({ endDate }) => monthIndex(endDate))
  );

const createAxis = (today: Date) => {
  const length = axisEndFor(today) - axisStart;
  const positionOf = (index: number): number => ((index - axisStart) / length) * 100;
  return { positionOf, now: positionOf(monthIndex(toYearMonth(today)) + 1) };
};

export interface YearTick {
  year: number;
  left: number;
}

export interface Timeline {
  lanes: Lane[];
  ticks: YearTick[];
  now: number;
}

export const buildTimeline = (today: Date): Timeline => {
  const { positionOf, now } = createAxis(today);
  const barFor = (start: string, end?: string): Lane["bar"] => {
    const left = positionOf(monthIndex(start));
    const right = end ? positionOf(monthIndex(end) + 1) : now;
    return { left, width: right - left };
  };
  const firstYear = Math.ceil(axisStart / 12);
  const lastYear = Math.floor(axisEndFor(today) / 12);
  const ticks = Array.from({ length: lastYear - firstYear + 1 }, (_, offset) => firstYear + offset)
    .map((year) => ({ year, left: positionOf(year * 12) }))
    .filter(({ left }) => Math.abs(left - now) > MIN_TICK_DISTANCE_TO_NOW);

  const jobs = experienceData.map((job) => ({
    id: laneId(job.company_name),
    name: job.company_name,
    role: job.title,
    dates: job.date,
    icon: job.icon,
    isCurrent: Boolean(job.current),
    location: job.location,
    website: job.website,
    bullets: job.bullets,
    techs: job.techRelated,
    bar: barFor(job.startDate, job.endDate),
  }));
  const studies = educationData.map((study) => ({
    id: laneId(study.school),
    name: study.school,
    role: study.degree,
    dates: study.date,
    icon: study.icon,
    isCurrent: monthIndex(study.endDate) >= monthIndex(toYearMonth(today)),
    bullets: study.detail ? [study.detail] : [],
    techs: study.techRelated ?? [],
    bar: barFor(study.startDate, study.endDate),
  }));
  return { lanes: [...jobs, ...studies], ticks, now };
};

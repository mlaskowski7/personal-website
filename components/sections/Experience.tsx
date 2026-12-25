import Image from "next/image";
import { buildTimeline, type Lane, type Timeline } from "@/lib/timeline";
import { Icon } from "../Icon";
import { TechList } from "../TechList";
import { OpenLinkedLane } from "./OpenLinkedLane";

function TimeAxis({ ticks, now }: Pick<Timeline, "ticks" | "now">) {
  return (
    <div aria-hidden="true" className="hidden grid-cols-[19rem_minmax(0,1fr)_2rem] gap-6 lg:grid">
      <div />
      <div className="relative h-8 font-semibold tabular-nums text-on-pool-muted">
        {ticks.map(({ year, left }) => (
          <span key={year} className="absolute -translate-x-1/2" style={{ left: `${left}%` }}>
            {year}
          </span>
        ))}
        <span
          className="absolute -translate-x-1/2 rounded-full bg-pool px-2 font-bold text-ball"
          style={{ left: `${now}%` }}
        >
          Now
        </span>
      </div>
    </div>
  );
}

function LaneBar({ lane }: { lane: Lane }) {
  return (
    <div aria-hidden="true" className="relative h-3 rounded-full bg-[color-mix(in_oklch,var(--pool)_72%,var(--pool-line))]">
      <div
        className={`absolute inset-y-0 rounded-full ${lane.isCurrent ? "bg-ball" : "bg-on-pool"}`}
        style={{ left: `${lane.bar.left}%`, width: `${lane.bar.width}%` }}
      />
    </div>
  );
}

function LaneRow({ lane, isOpen }: { lane: Lane; isOpen: boolean }) {
  return (
    <details id={lane.id} open={isOpen} className="lane scroll-mt-20">
      <summary className="grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-x-6 gap-y-3 rounded-lg py-5 lg:grid-cols-[19rem_minmax(0,1fr)_2rem]">
        <span className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[white]">
            <Image src={lane.icon} alt="" width={32} height={32} unoptimized className="size-8 object-contain" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-[1.625rem] font-bold leading-none">{lane.name}</span>
            <span className="mt-1 block text-base leading-snug">{lane.role}</span>
            <span className="block text-base leading-snug text-on-pool-muted">{lane.dates}</span>
          </span>
        </span>
        <span className="max-lg:col-span-2 max-lg:row-start-2">
          <LaneBar lane={lane} />
        </span>
        <span className="lane-toggle max-lg:col-start-2 max-lg:row-start-1">
          <Icon name="chevron" className="size-7" />
        </span>
      </summary>
      <div className="grid gap-6 pb-8 lg:grid-cols-[19rem_minmax(0,1fr)_2rem]">
        <div className="text-on-pool-muted lg:pl-16">
          {lane.location && <p>{lane.location}</p>}
          {lane.website && (
            <a href={lane.website} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center font-semibold text-on-pool underline underline-offset-4">
              Visit {new URL(lane.website).hostname.replace("www.", "")}
            </a>
          )}
        </div>
        <div className="max-w-[46rem]">
          <ul className="space-y-3">
            {lane.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <div className="mt-5">
            <TechList techs={lane.techs} label={`Technologies at ${lane.name}`} />
          </div>
        </div>
      </div>
    </details>
  );
}

export function Experience() {
  const { lanes, ticks, now } = buildTimeline(new Date());
  return (
    <section id="experience" aria-labelledby="experience-title" className="on-pool bg-pool pb-24 pt-14 text-on-pool sm:pb-32 sm:pt-20">
      <OpenLinkedLane />
      <div className="page">
        <h2 id="experience-title" className="heading">Experience</h2>
        <p className="mb-10 mt-4 max-w-[36rem] text-lg text-on-pool-muted">
          One lane for each job, and one for my degree. Yellow lanes are current. Open any lane for details.
        </p>
        <TimeAxis ticks={ticks} now={now} />
        <div className="lane-rope" aria-hidden="true" />
        {lanes.map((lane, index) => (
          <div key={lane.id}>
            <LaneRow lane={lane} isOpen={index === 0} />
            <div className="lane-rope" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}

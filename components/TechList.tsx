import type { Tech } from "@/lib/constants";

export function TechList({ techs, label }: { techs: Tech[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {techs.map((tech) => (
        <li
          key={tech.name}
          className="flex items-center gap-2 rounded-full bg-[white] py-1 pl-1.5 pr-3 text-[0.9375rem] font-medium leading-6 text-on-ball"
        >
          <TechIcon tech={tech} />
          {tech.name}
        </li>
      ))}
    </ul>
  );
}

export function TechIcon({ tech }: { tech: Tech }) {
  if (!tech.icon) return <span className="w-1" />;
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[white]">
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVGs gain nothing from the image optimizer */}
      <img src={tech.icon} alt="" width={16} height={16} loading="lazy" className="size-4 object-contain" />
    </span>
  );
}

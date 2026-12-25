import type { Tech } from "@/lib/constants";
import { BrandIcon } from "./BrandIcon";

export function TechList({ techs, label }: { techs: Tech[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {techs.map((tech) => (
        <li key={tech.name} className="flex items-center gap-2 rounded border border-line bg-panel py-1 pl-1.5 pr-2.5 text-sm leading-5">
          {tech.icon && <BrandIcon src={tech.icon} />}
          {tech.name}
        </li>
      ))}
    </ul>
  );
}

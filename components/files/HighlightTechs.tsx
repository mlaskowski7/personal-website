import type { Tech } from "@/lib/constants";

const escapePattern = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function HighlightTechs({ text, techs }: { text: string; techs: Tech[] }) {
  if (!techs.length) return text;
  const names = techs.map(({ name }) => name).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(?<![A-Za-z0-9])(${names.map(escapePattern).join("|")})(?![A-Za-z0-9])`);
  return text.split(pattern).map((part, index) =>
    names.includes(part) ? (
      <span key={index} className="font-semibold text-cyan">
        {part}
      </span>
    ) : (
      part
    )
  );
}

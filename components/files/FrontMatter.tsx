import type { ReactNode } from "react";

interface FrontMatterProps {
  fields: { name: string; value: ReactNode }[];
}

export function FrontMatter({ fields }: FrontMatterProps) {
  return (
    <div>
      <p aria-hidden="true" className="text-muted">---</p>
      <dl>
        {fields.map(({ name, value }) => (
          <div key={name} className="flex gap-2">
            <dt className="shrink-0 text-cyan">{name}:</dt>
            <dd className="text-green">{value}</dd>
          </div>
        ))}
      </dl>
      <p aria-hidden="true" className="text-muted">---</p>
    </div>
  );
}

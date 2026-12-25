import { about, socials } from "@/lib/constants";

const CONTACTS = socials.map(({ name, link, username }) => ({ key: name.toLowerCase(), link, username }));

export function ContactFields() {
  return (
    <dl>
      {CONTACTS.map(({ key, link, username }) => (
        <div key={key} className="flex flex-wrap items-center gap-x-3">
          <dt className="w-24 text-cyan">{key}:</dt>
          <dd className="min-w-0">
            <a
              href={link}
              target={link.startsWith("https") ? "_blank" : undefined}
              rel="noreferrer"
              className="text-action inline-flex min-h-11 items-center [overflow-wrap:anywhere] sm:min-h-7"
            >
              {username}
            </a>
          </dd>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-3">
        <dt className="w-24 text-cyan">languages:</dt>
        <dd>{about.spokenLanguages.map(({ name, level }) => `${name} (${level})`).join(", ")}</dd>
      </div>
    </dl>
  );
}

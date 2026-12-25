import { certifications, emailAddress, findProject, resumePath, socials } from "./constants";
import { siteFiles } from "./files";
import { history } from "./history";
import { skills } from "./skills";

export type SearchAction = "copy-email" | "toggle-theme";

export interface SearchItem {
  id: string;
  group: "Files" | "Experience" | "Skills" | "Certificates" | "Actions";
  label: string;
  detail: string;
  keywords: string;
  href?: string;
  action?: SearchAction;
}

const fileItems: SearchItem[] = siteFiles.map((file) => {
  const project = findProject(file.path.replace("/projects/", ""));
  return {
    id: `file-${file.path}`,
    group: "Files",
    label: file.title,
    detail: file.name,
    keywords: project
      ? `${file.name} ${project.tagline} ${project.techUsed.map(({ name }) => name).join(" ")}`
      : file.name,
    href: file.path,
  };
});

const historyItems: SearchItem[] = history.map((entry) => ({
  id: `history-${entry.id}`,
  group: "Experience",
  label: `${entry.organisation}, ${entry.title}`,
  detail: entry.dates,
  keywords: `${entry.details.join(" ")} ${entry.techs.map(({ name }) => name).join(" ")}`,
  href: `/experience#${entry.id}`,
}));

const countLabel = (count: number): string => (count === 1 ? "1 reference" : `${count} references`);

const skillItems: SearchItem[] = skills.map((skill) => ({
  id: `skill-${skill.slug}`,
  group: "Skills",
  label: skill.name,
  detail: countLabel(skill.jobs.length + skill.projects.length + skill.certificates.length),
  keywords: skill.category,
  href: `/skills#${skill.slug}`,
}));

const certificateItems: SearchItem[] = certifications.map((certificate) => ({
  id: `certificate-${certificate.name}`,
  group: "Certificates",
  label: certificate.name,
  detail: `${certificate.issuer}, ${certificate.year}`,
  keywords: certificate.skills.join(" "),
  href: "/certificates",
}));

const actionItems: SearchItem[] = [
  { label: "Copy email address", detail: emailAddress, keywords: "contact hire", action: "copy-email" as const },
  { label: "Switch theme", detail: "Light or dark", keywords: "dark light mode", action: "toggle-theme" as const },
  { label: "Open resume PDF", detail: "PDF", keywords: "cv download", href: resumePath },
  ...socials
    .filter(({ link }) => link.startsWith("https"))
    .map(({ name, link, username }) => ({
      label: `Open ${name}`,
      detail: username,
      keywords: "social profile",
      href: link,
    })),
].map((item) => ({ ...item, id: `action-${item.label}`, group: "Actions" }));

const searchItems: SearchItem[] = [
  ...fileItems,
  ...historyItems,
  ...skillItems,
  ...certificateItems,
  ...actionItems,
];

const MAX_RESULTS = 40;
const START_GROUPS = new Set<SearchItem["group"]>(["Files", "Actions"]);
const START_PATHS = new Set(siteFiles.map(({ path }) => path).filter((path) => !path.startsWith("/projects/")));

const scoreItem = (item: SearchItem, query: string, terms: string[]): number => {
  const label = item.label.toLowerCase();
  const everything = `${label} ${item.detail} ${item.keywords}`.toLowerCase();
  if (!terms.every((term) => everything.includes(term))) return 0;
  if (label === query) return 5;
  if (label.startsWith(query)) return 4;
  if (label.split(/[\s,./-]+/).some((word) => word.startsWith(terms[0]))) return 3;
  return label.includes(query) ? 2 : 1;
};

export const search = (rawQuery: string): SearchItem[] => {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return searchItems.filter(
      ({ group, href }) => START_GROUPS.has(group) && (group !== "Files" || START_PATHS.has(href ?? ""))
    );
  }
  const terms = query.split(/\s+/);
  return searchItems
    .map((item) => ({ item, score: scoreItem(item, query, terms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map(({ item }) => item);
};

import {
  about,
  categoryLabels,
  certifications,
  emailAddress,
  experienceData,
  findProject,
  projects,
  siteUrl,
  socials,
  type Project,
} from "./constants";
import { findFile, type Language } from "./files";
import { historyWithCertificates } from "./history";
import { skills } from "./skills";

const quote = (text: string): string => JSON.stringify(text);
const quoteAll = (items: string[]): string => items.map(quote).join(", ");
const toJson = (value: unknown): string => JSON.stringify(value, null, 2);

const readmeSource = (): string =>
  [
    "---",
    `name: ${about.name}`,
    `role: ${about.role}`,
    `location: ${about.location}`,
    "---",
    "",
    "# Hi, I'm Mateusz",
    "",
    about.headline,
    "",
    about.approach,
    "",
    "## Experience",
    "",
    ...experienceData.map((job) => `- **${job.company_name}**, ${job.title}, ${job.date}`),
    "",
    "## Outside work",
    "",
    about.outsideWork,
    "",
    "## Projects",
    "",
    ...projects.map((project) => `- [${project.title}](${project.repoLink}): ${project.tagline}`),
  ].join("\n");

const experienceSource = (): string =>
  historyWithCertificates
    .map(({ id, hash, isPeriod, organisation, dates, title, details }) =>
      [
        `commit ${hash}${isPeriod ? ` (${id})` : ""}`,
        `Author: ${about.name}`,
        `Company: ${organisation}`,
        `Date: ${dates}`,
        "",
        `    ${title}`,
        "",
        ...details.map((detail) => `+ ${detail}`),
      ].join("\n")
    )
    .join("\n\n");

const skillsSource = (): string =>
  toJson(
    Object.fromEntries(
      Object.keys(categoryLabels).map((category) => [
        category,
        Object.fromEntries(
          skills
            .filter((skill) => skill.category === category)
            .map((skill) => [
              skill.name,
              [...skill.jobs, ...skill.projects, ...skill.certificates].map(({ label }) => label),
            ])
        ),
      ])
    )
  );

const projectsSource = (): string =>
  [
    "# Personal projects",
    "",
    ...projects.flatMap((project) => [
      `## ${project.title}`,
      "",
      project.tagline,
      `year: ${project.year}`,
      `stack: ${project.techUsed.map(({ name }) => name).join(", ")}`,
      "",
    ]),
  ].join("\n");

const certificatesSource = (): string =>
  toJson(
    certifications.map(({ name, issuer, year, skills: measured, verifyLink }) => ({
      name,
      issuer,
      year: Number(year),
      skills: measured,
      verify: verifyLink?.startsWith("/") ? siteUrl + verifyLink : verifyLink,
    }))
  );

const contactSource = (): string =>
  toJson({
    name: about.name,
    location: about.location,
    email: emailAddress,
    ...Object.fromEntries(
      socials
        .filter(({ link }) => link.startsWith("https"))
        .map(({ name, link }) => [name.toLowerCase(), link])
    ),
    languages: Object.fromEntries(about.spokenLanguages.map(({ name, level }) => [name, level])),
  });

type ProjectTemplate = (name: string, year: string, stack: string) => string;

const PROJECT_TEMPLATES: Partial<Record<Language, ProjectTemplate>> = {
  Rust: (name, year, stack) => `struct Project {
    name: &'static str,
    year: u32,
    stack: &'static [&'static str],
}

fn main() {
    let project = Project {
        name: ${name},
        year: ${year},
        stack: &[${stack}],
    };
    render(project);
}`,
  Go: (name, year, stack) => `package main

type Project struct {
    Name  string
    Year  int
    Stack []string
}

func main() {
    project := Project{
        Name:  ${name},
        Year:  ${year},
        Stack: []string{${stack}},
    }
    Render(project)
}`,
  Java: (name, year, stack) => `import java.util.List;

record Project(String name, int year, List<String> stack) {

    public static void main(String[] args) {
        var project = new Project(
            ${name},
            ${year},
            List.of(${stack})
        );
        render(project);
    }
}`,
  Python: (name, year, stack) => `from dataclasses import dataclass


@dataclass
class Project:
    name: str
    year: int
    stack: list[str]


project = Project(
    name=${name},
    year=${year},
    stack=[${stack}],
)
render(project)`,
  "C#": (name, year, stack) => `public record Project(string Name, int Year, string[] Stack);

var project = new Project(
    Name: ${name},
    Year: ${year},
    Stack: [${stack}]
);

Render(project);`,
  "C++": (name, year, stack) => `struct Project {
    std::string name;
    int year;
    std::vector<std::string> stack;
};

int main() {
    Project project{${name}, ${year}, {${stack}}};
    render(project);
}`,
};

const typescriptProject: ProjectTemplate = (name, year, stack) => `interface Project {
  name: string;
  year: number;
  stack: string[];
}

const project: Project = {
  name: ${name},
  year: ${year},
  stack: [${stack}],
};

export default function Page() {
  return render(project);
}`;

const projectSource = (project: Project, language: Language): string => {
  const template = PROJECT_TEMPLATES[language] ?? typescriptProject;
  const comment = language === "Python" ? "#" : "//";
  const code = template(quote(project.title), project.year, quoteAll(project.techUsed.map(({ name }) => name)));
  return `${comment} ${project.tagline}\n${comment} ${project.repoLink}\n\n${code}`;
};

const PAGE_SOURCES: Record<string, () => string> = {
  "/": readmeSource,
  "/experience": experienceSource,
  "/skills": skillsSource,
  "/projects": projectsSource,
  "/certificates": certificatesSource,
  "/contact": contactSource,
};

export const sourceFor = (path: string): string | undefined => {
  const pageSource = PAGE_SOURCES[path];
  if (pageSource) return pageSource();
  const project = findProject(path.replace("/projects/", ""));
  const file = findFile(path);
  return project && file ? projectSource(project, file.language) : undefined;
};

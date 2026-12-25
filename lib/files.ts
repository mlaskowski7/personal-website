import { projects, type Project } from "./constants";

export type Language =
  | "Markdown"
  | "JSON"
  | "Git log"
  | "PDF"
  | "Rust"
  | "Go"
  | "Java"
  | "Python"
  | "C#"
  | "C++"
  | "TypeScript"
  | "Terraform";

export interface SiteFile {
  path: string;
  name: string;
  title: string;
  language: Language;
  icon: string;
}

const PROJECT_LANGUAGES: { tech: string; extension: string; language: Language; icon: string }[] = [
  { tech: "Rust", extension: "rs", language: "Rust", icon: "rust" },
  { tech: "Go", extension: "go", language: "Go", icon: "go" },
  { tech: "Java", extension: "java", language: "Java", icon: "java" },
  { tech: "Python", extension: "py", language: "Python", icon: "python" },
  { tech: "C#", extension: "cs", language: "C#", icon: "csharp" },
  { tech: "C++", extension: "cpp", language: "C++", icon: "cplusplus" },
  { tech: "React", extension: "tsx", language: "TypeScript", icon: "react" },
  { tech: "Next.js", extension: "tsx", language: "TypeScript", icon: "react" },
];

const FALLBACK_LANGUAGE = { extension: "ts", language: "TypeScript", icon: "typescript" } as const;

const toProjectFile = (project: Project): SiteFile => {
  const { extension, language, icon } =
    PROJECT_LANGUAGES.find(({ tech }) => project.techUsed.some(({ name }) => name === tech)) ??
    FALLBACK_LANGUAGE;
  return {
    path: `/projects/${project.slug}`,
    name: `${project.slug}.${extension}`,
    title: project.title,
    language,
    icon,
  };
};

export const readmeFile: SiteFile = {
  path: "/",
  name: "README.md",
  title: "Home",
  language: "Markdown",
  icon: "markdown",
};

export const experienceFile: SiteFile = {
  path: "/experience",
  name: "experience.log",
  title: "Experience",
  language: "Git log",
  icon: "git",
};

export const skillsFile: SiteFile = {
  path: "/skills",
  name: "tech-stack.json",
  title: "Skills",
  language: "JSON",
  icon: "json",
};

export const projectsFile: SiteFile = {
  path: "/projects",
  name: "personal-projects",
  title: "Projects",
  language: "Markdown",
  icon: "markdown",
};

export const certificatesFile: SiteFile = {
  path: "/certificates",
  name: "certificates.json",
  title: "Certificates",
  language: "JSON",
  icon: "json",
};

export const contactFile: SiteFile = {
  path: "/contact",
  name: "contact.json",
  title: "Contact",
  language: "JSON",
  icon: "json",
};

export const resumeFile: SiteFile = {
  path: "/resume",
  name: "resume.pdf",
  title: "Resume",
  language: "PDF",
  icon: "filetype-pdf",
};

export const typingTestFile: SiteFile = {
  path: "/typing-test",
  name: "typing_test.go",
  title: "Typing test",
  language: "Go",
  icon: "go",
};

export const projectFiles: SiteFile[] = projects.map(toProjectFile);

export const siteFiles: SiteFile[] = [
  readmeFile,
  experienceFile,
  skillsFile,
  projectsFile,
  ...projectFiles,
  certificatesFile,
  contactFile,
  resumeFile,
  typingTestFile,
];

export const findFile = (path: string): SiteFile | undefined =>
  siteFiles.find((file) => file.path === path);

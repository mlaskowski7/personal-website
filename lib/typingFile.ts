import { useSyncExternalStore } from "react";
import { typingTestFile, type SiteFile } from "./files";
import { snippetLanguages, type SnippetLanguage } from "./snippets";

const listeners = new Set<() => void>();
let current: SnippetLanguage = snippetLanguages[0];

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const selectSnippetLanguage = (choice: SnippetLanguage): void => {
  current = choice;
  listeners.forEach((notify) => notify());
};

export const useSnippetLanguage = (): SnippetLanguage =>
  useSyncExternalStore(subscribe, () => current, () => snippetLanguages[0]);

/** The typing test file takes the name, icon and language of the code being typed. */
export const useDisplayedFile = <File extends SiteFile | undefined>(file: File): File | SiteFile => {
  const { language, fileName, icon } = useSnippetLanguage();
  return file?.path === typingTestFile.path ? { ...typingTestFile, name: fileName, language, icon } : file;
};

import { findFile } from "./files";

const STORAGE_KEY = "open-tabs";
const EMPTY: string[] = [];

let openPaths: string[] | undefined;
const listeners = new Set<() => void>();

const load = (): string[] => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return EMPTY;
    return stored.filter((path): path is string => typeof path === "string" && Boolean(findFile(path)));
  } catch {
    return EMPTY;
  }
};

const save = (paths: string[]): void => {
  openPaths = paths;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(paths));
  } catch {
    // Blocked storage only means that the tabs do not survive a reload.
  }
  listeners.forEach((notify) => notify());
};

export const readTabs = (): string[] => {
  openPaths ??= load();
  return openPaths;
};

export const readServerTabs = (): string[] => EMPTY;

export const subscribeToTabs = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const openTab = (path: string): void => {
  const paths = readTabs();
  if (!paths.includes(path)) save([...paths, path]);
};

export const closeTab = (path: string): void => {
  save(readTabs().filter((other) => other !== path));
};

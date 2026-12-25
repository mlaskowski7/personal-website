const STORAGE_KEY = "typing-best";

const readScores = (): Record<string, number> => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (typeof stored !== "object" || stored === null) return {};
    return Object.fromEntries(
      Object.entries(stored).filter((entry): entry is [string, number] => typeof entry[1] === "number")
    );
  } catch {
    return {};
  }
};

export const readBest = (key: string): number => readScores()[key] ?? 0;

export const saveBest = (key: string, score: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readScores(), [key]: score }));
  } catch {
    // Blocked storage only means that the best score is not kept.
  }
};

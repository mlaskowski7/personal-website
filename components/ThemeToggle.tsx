"use client";

import { useSyncExternalStore } from "react";
import { readTheme, saveTheme, subscribeToTheme } from "@/lib/theme";
import { Icon } from "./Icon";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "light");
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => saveTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} theme`}
      className="grid size-11 place-items-center rounded-full hover:bg-pool-line"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { openPalette } from "@/lib/palette";

const subscribeToNothing = () => () => undefined;
const isApple = (): boolean => /Mac|iPhone|iPad/.test(navigator.userAgent);

export function SearchButton() {
  const hasCommandKey = useSyncExternalStore(subscribeToNothing, isApple, () => false);
  return (
    <button
      type="button"
      onClick={openPalette}
      className="icon-button lg:flex lg:h-9 lg:w-full lg:items-center lg:justify-start lg:gap-3 lg:border lg:border-control lg:bg-editor lg:px-3 lg:text-sm"
    >
      <Icon name="search" className="size-5 lg:size-4" />
      <span className="max-lg:sr-only">Search files, jobs and skills</span>
      <kbd className="ml-auto hidden font-mono text-xs lg:block">{hasCommandKey ? "\u2318K" : "Ctrl K"}</kbd>
    </button>
  );
}

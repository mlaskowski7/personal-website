"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import { socials } from "@/lib/constants";
import { findFile } from "@/lib/files";
import { useDisplayedFile } from "@/lib/typingFile";

const REPOSITORY = "https://github.com/mlaskowski7/personal-website";
const CLOCK_INTERVAL_MS = 5000;

const warsawTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Warsaw",
  hour: "2-digit",
  minute: "2-digit",
});

const readTime = (): string => warsawTime.format(new Date());

const subscribeToClock = (onTick: () => void): (() => void) => {
  const timer = setInterval(onTick, CLOCK_INTERVAL_MS);
  return () => clearInterval(timer);
};

const LINK = "flex h-full items-center gap-1.5 px-2 hover:bg-[white]/15 -outline-offset-2 focus-visible:outline-on-status";

export function StatusBar() {
  const file = useDisplayedFile(findFile(usePathname()));
  const time = useSyncExternalStore(subscribeToClock, readTime, () => "");
  return (
    <footer className="sticky bottom-0 z-30 hidden h-status items-center justify-between bg-status px-2 text-xs leading-none text-on-status lg:flex">
      <div className="flex h-full items-center">
        <a href={REPOSITORY} target="_blank" rel="noreferrer" className={LINK}>
          <Icon name="branch" className="size-3.5" />
          main
          <span className="sr-only">, source code of this site</span>
        </a>
        {time && <span className="px-2">Warsaw {time}</span>}
      </div>
      <div className="flex h-full items-center">
        {file && <span className="px-2">{file.language}</span>}
        {socials.map(({ name, link }) => (
          <a key={name} href={link} target={link.startsWith("https") ? "_blank" : undefined} rel="noreferrer" className={LINK}>
            {name}
          </a>
        ))}
      </div>
    </footer>
  );
}

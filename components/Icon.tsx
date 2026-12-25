const PATHS = {
  close: "M6 6l12 12M18 6 6 18",
  chevron: "m9 6 6 6-6 6",
  files: "M4 5h5l2 2h9v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  branch: "M6 8.5v7M6 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM6 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM18 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM18 11.5c0 3-4 3.5-12 4",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21",
  keyboard: "M3 6h18v12H3ZM7 10h.01M11 10h.01M15 10h.01M18 10h.01M8 14h8",
  menu: "M4 6h16M4 12h16M4 18h16",
  home: "M4 11 12 4l8 7M6 9.5V20h12V9.5",
  briefcase: "M4 8h16v11H4ZM9 8V5h6v3M4 13h16",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
  layers: "m12 4 9 5-9 5-9-5ZM3 14l9 5 9-5",
  mail: "M3 6h18v12H3ZM3 7l9 7 9-7",
  sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z",
  pause: "M9 5v14M15 5v14",
  play: "M7 5v14l11-7Z",
  restart: "M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5",
} as const;

export type IconName = keyof typeof PATHS;

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

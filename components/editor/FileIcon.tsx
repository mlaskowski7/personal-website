import { BrandIcon } from "@/components/BrandIcon";

const DARK_ICONS = new Set(["rust", "java"]);

export function FileIcon({ icon }: { icon: string }) {
  const src = `/icons/${icon}.svg`;
  if (DARK_ICONS.has(icon)) return <BrandIcon src={src} className="size-4" />;
  // eslint-disable-next-line @next/next/no-img-element -- small local SVGs gain nothing from the image optimizer
  return <img src={src} alt="" width={16} height={16} className="size-4 shrink-0 object-contain" />;
}

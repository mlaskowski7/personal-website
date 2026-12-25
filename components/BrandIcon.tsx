interface BrandIconProps {
  src: string;
  className?: string;
}

export function BrandIcon({ src, className = "size-5" }: BrandIconProps) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded bg-[white] p-0.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVGs gain nothing from the image optimizer */}
      <img src={src} alt="" loading="lazy" className="size-full object-contain" />
    </span>
  );
}

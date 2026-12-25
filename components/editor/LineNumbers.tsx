const LINE_COUNT = 400;

const numbersFrom = (start: number): string =>
  Array.from({ length: LINE_COUNT }, (_, index) => start + index).join("\n");

export function LineNumbers({ start = 1 }: { start?: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-14 select-none overflow-hidden sm:block">
      <pre className="absolute inset-x-0 top-7 text-right text-xs leading-7 text-muted">{numbersFrom(start)}</pre>
    </div>
  );
}

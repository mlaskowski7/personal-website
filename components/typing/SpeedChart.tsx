import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { SpeedSample } from "@/lib/typing";

const WIDTH = 600;
const HEIGHT = 220;
const LEFT = 36;
const RIGHT = 14;
const TOP = 12;
const BOTTOM = 28;
const GRID_STEPS = 4;
const TOOLTIP_FLIP_AT = 70;

const niceMaximum = (value: number): number => Math.max(20, Math.ceil(value / 20) * 20);

export function SpeedChart({ samples }: { samples: SpeedSample[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  if (samples.length < 2) return null;

  const lastSecond = samples[samples.length - 1].second;
  const maximum = niceMaximum(Math.max(...samples.map((sample) => sample.wordsPerMinute)));
  const x = (second: number) => LEFT + ((second - 1) / (lastSecond - 1)) * (WIDTH - LEFT - RIGHT);
  const y = (speed: number) => HEIGHT - BOTTOM - (speed / maximum) * (HEIGHT - TOP - BOTTOM);
  const path = samples.map(({ second, wordsPerMinute }) => `${x(second)},${y(wordsPerMinute)}`).join(" ");
  const active = activeIndex === null ? undefined : samples[activeIndex];

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * WIDTH;
    const ratio = (position - LEFT) / (WIDTH - LEFT - RIGHT);
    setActiveIndex(Math.min(samples.length - 1, Math.max(0, Math.round(ratio * (samples.length - 1)))));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActiveIndex(Math.min(samples.length - 1, Math.max(0, (activeIndex ?? -1) + step)));
  };

  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-bold">Speed during the flight, in words per minute</figcaption>
      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Line chart of typing speed. Use the arrow keys to read each second."
          tabIndex={0}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setActiveIndex(null)}
          className="w-full touch-pan-y text-ink"
        >
          {Array.from({ length: GRID_STEPS + 1 }, (_, step) => (maximum / GRID_STEPS) * step).map((value) => (
            <g key={value}>
              <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(value)} y2={y(value)} className="stroke-line" />
              <text x={LEFT - 8} y={y(value) + 4} textAnchor="end" className="fill-muted text-xs">{value}</text>
            </g>
          ))}
          {[1, Math.round((lastSecond + 1) / 2), lastSecond].map((second) => (
            <text key={second} x={x(second)} y={HEIGHT - 6} textAnchor={second === lastSecond ? "end" : "middle"} className="fill-muted text-xs">
              {second}s
            </text>
          ))}
          <polyline points={path} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-blue" />
          {active && (
            <>
              <line x1={x(active.second)} x2={x(active.second)} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-control" />
              <circle cx={x(active.second)} cy={y(active.wordsPerMinute)} r="5" strokeWidth="2" className="fill-blue stroke-editor" />
            </>
          )}
        </svg>
        {active && (
          <p
            role="status"
            className="pointer-events-none absolute top-1 whitespace-nowrap rounded border border-line bg-panel px-2 text-sm"
            style={{
              left: `${(x(active.second) / WIDTH) * 100}%`,
              transform: (x(active.second) / WIDTH) * 100 > TOOLTIP_FLIP_AT ? "translateX(calc(-100% - 0.75rem))" : "translateX(0.75rem)",
            }}
          >
            <strong>{active.wordsPerMinute} wpm</strong> <span className="text-muted">at {active.second}s</span>
          </p>
        )}
      </div>
    </figure>
  );
}

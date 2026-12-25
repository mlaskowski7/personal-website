import { useEffect, useRef } from "react";
import type { SpeedSample } from "@/lib/typing";
import { SpeedChart } from "./SpeedChart";

interface TypingResultProps {
  wordsPerMinute: number;
  accuracy: number;
  previousBest: number;
  samples: SpeedSample[];
  missed: Record<string, number>;
  onRestart: () => void;
}

const MISSED_SHOWN = 5;

const keyName = (key: string): string => ({ "\n": "Enter", " ": "Space" })[key] ?? key;

const bestMessage = (score: number, previousBest: number): string => {
  if (!previousBest) return "This is your first score for this setup.";
  if (score > previousBest) return `New personal best. The last one was ${previousBest} wpm.`;
  return `Your best for this setup is ${previousBest} wpm.`;
};

export function TypingResult({ wordsPerMinute, accuracy, previousBest, samples, missed, onRestart }: TypingResultProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  const mostMissed = Object.entries(missed)
    .sort(([, a], [, b]) => b - a)
    .slice(0, MISSED_SHOWN);

  return (
    <section className="mt-7 grid gap-x-12 gap-y-7 md:grid-cols-[16rem_minmax(0,1fr)]">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="focus:outline-none">
          <span className="block text-6xl font-bold leading-none text-blue">{wordsPerMinute}</span>
          <span className="block text-lg">words per minute</span>
        </h2>
        <p className="mt-3.5">{accuracy}% accuracy</p>
        <p className="text-sm leading-6 text-muted">{bestMessage(wordsPerMinute, previousBest)}</p>
        {mostMissed.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-bold">Keys you missed most</h3>
            <ul className="mt-1 flex flex-wrap gap-2">
              {mostMissed.map(([key, count]) => (
                <li key={key} className="rounded border border-line bg-panel px-2 text-sm leading-7">
                  <kbd className="font-mono font-bold text-red">{keyName(key)}</kbd> {count}
                </li>
              ))}
            </ul>
          </>
        )}
        <button type="button" onClick={onRestart} className="button button-primary mt-7">
          Fly again
        </button>
      </div>
      <SpeedChart samples={samples} />
    </section>
  );
}

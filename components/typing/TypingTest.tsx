"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Icon } from "@/components/Icon";
import type { CodeScene } from "@/components/scene/codeScene";
import { FlightScene } from "@/components/scene/FlightScene";
import { readBest, saveBest } from "@/lib/bestScores";
import { snippetLanguages } from "@/lib/snippets";
import {
  accuracy,
  charactersFor,
  correctCharacters,
  DURATIONS,
  startState,
  typingReducer,
  wordsPerMinute,
  type Duration,
} from "@/lib/typing";
import { selectSnippetLanguage, useSnippetLanguage } from "@/lib/typingFile";
import { SnippetView } from "./SnippetView";
import { TypingResult } from "./TypingResult";

const FASTEST_SHOWN_WPM = 90;
const TICK_MS = 100;

const OPTION = "min-h-11 rounded-md px-3 text-sm sm:min-h-9";
const optionStyle = (isSelected: boolean): string =>
  `${OPTION} ${isSelected ? "bg-action font-semibold text-on-action" : "text-muted hover:bg-raised hover:text-ink"}`;

export function TypingTest() {
  const choice = useSnippetLanguage();
  const [duration, setDuration] = useState<Duration>(30);
  const [state, dispatch] = useReducer(typingReducer, 0, startState);
  const [elapsed, setElapsed] = useState(0);
  const [previousBest, setPreviousBest] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const startedAtRef = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sceneRef = useRef<CodeScene | null>(null);

  const keepScene = useCallback((scene: CodeScene | null) => {
    sceneRef.current = scene;
  }, []);

  const code = choice.snippets[state.snippetIndex % choice.snippets.length];
  const characters = useMemo(() => charactersFor(code, choice.language), [code, choice.language]);
  const correct = correctCharacters(state, characters);
  const isRunning = state.status === "running";
  const speed = wordsPerMinute(correct, elapsed);
  const finalSpeed = wordsPerMinute(correct, duration);
  const scoreKey = `${choice.language}-${duration}`;

  const latest = useRef({ correct, characters, scoreKey });
  useEffect(() => {
    latest.current = { correct, characters, scoreKey };
  });

  useEffect(() => {
    if (matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    sceneRef.current?.setSpeed(isRunning ? speed / FASTEST_SHOWN_WPM : 0);
  }, [isRunning, speed]);

  useEffect(() => {
    if (!isRunning) return;
    let lastSecond = 0;
    const tick = () => {
      const seconds = Math.min(duration, (performance.now() - startedAtRef.current) / 1000);
      setElapsed(seconds);
      if (Math.floor(seconds) > lastSecond) {
        lastSecond = Math.floor(seconds);
        dispatch({ type: "sample", second: lastSecond, characters: latest.current.characters });
      }
      if (seconds < duration) return;
      const score = wordsPerMinute(latest.current.correct, duration);
      const best = readBest(latest.current.scoreKey);
      setPreviousBest(best);
      if (score > best) saveBest(latest.current.scoreKey, score);
      dispatch({ type: "finish" });
    };
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning, duration]);

  const restart = () => {
    dispatch({ type: "restart", snippetIndex: state.snippetIndex + 1 });
    setElapsed(0);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const onInput = (event: FormEvent<HTMLTextAreaElement>) => {
    const { value } = event.currentTarget;
    if (state.status === "ready") startedAtRef.current = performance.now();
    if (value.length > state.typed.length) {
      const expected = characters[value.length - 1];
      const typed = value.at(-1) ?? "";
      if (expected?.value === typed) sceneRef.current?.type(typed, expected.kind);
      else sceneRef.current?.stumble(typed);
      if (value.length >= characters.length) sceneRef.current?.roll();
    }
    dispatch({ type: "input", value, characters });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") restart();
    if (event.key.startsWith("Arrow") || event.key === "Home") event.preventDefault();
  };

  const moveCaretToEnd = (input: HTMLTextAreaElement) => input.setSelectionRange(input.value.length, input.value.length);

  return (
    <>
      <div className="relative h-44 overflow-hidden border-b border-line sm:h-64">
        <FlightScene onSceneChange={keepScene} />
        <dl className="absolute left-5 top-3 flex gap-6 sm:left-8">
          {[
            { label: "seconds left", value: Math.ceil(duration - elapsed) },
            { label: "wpm", value: speed },
            { label: "accuracy", value: `${accuracy(state)}%` },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse rounded bg-editor/80 px-1">
              <dt className="text-xs leading-4 text-muted">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums leading-8">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto w-full max-w-[60rem] px-5 pb-28 pt-5 sm:px-8 lg:pb-10">
        <h1 className="sr-only">Typing test</h1>
        <div className={`flex-wrap items-center gap-x-6 gap-y-2 ${isRunning ? "hidden sm:flex" : "flex"}`}>
          <div role="group" aria-label="Language" className="-ml-3 flex flex-wrap">
            {snippetLanguages.map((option) => (
              <button
                key={option.language}
                type="button"
                aria-pressed={option === choice}
                className={optionStyle(option === choice)}
                onClick={() => {
                  selectSnippetLanguage(option);
                  restart();
                }}
              >
                {option.language}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Duration" className="flex max-sm:-ml-3">
            {DURATIONS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === duration}
                className={optionStyle(option === duration)}
                onClick={() => {
                  setDuration(option);
                  restart();
                }}
              >
                {option}s
              </button>
            ))}
          </div>
        </div>

        {state.status === "finished" ? (
          <TypingResult
            wordsPerMinute={finalSpeed}
            accuracy={accuracy(state)}
            previousBest={previousBest}
            samples={state.samples}
            missed={state.missed}
            onRestart={restart}
          />
        ) : (
          <>
            <div className="relative mt-5 cursor-text rounded-md border border-line bg-panel focus-within:border-blue">
              <SnippetView characters={characters} typed={state.typed} isFocused={isFocused} />
              <textarea
                ref={inputRef}
                value={state.typed}
                aria-label="Type the code shown here"
                aria-describedby="snippet"
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                onInput={onInput}
                onChange={() => undefined}
                onKeyDown={onKeyDown}
                onPaste={(event) => event.preventDefault()}
                onSelect={(event) => moveCaretToEnd(event.currentTarget)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent"
              />
              {!isFocused && (
                <p className="pointer-events-none absolute inset-0 grid place-items-center rounded-md bg-panel/85 font-semibold">
                  Tap here, then start typing
                </p>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <p>The clock starts with your first key. Indentation fills itself in.</p>
              <button type="button" onClick={restart} className="button button-secondary text-ink">
                <Icon name="restart" />
                Restart<span className="max-sm:hidden">(Esc)</span>
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

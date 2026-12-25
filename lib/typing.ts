import { tokenize, type TokenKind } from "./highlight";
import type { SnippetLanguage } from "./snippets";

export const DURATIONS = [15, 30, 60] as const;

export type Duration = (typeof DURATIONS)[number];

export interface Character {
  /** what the visitor has to type */
  value: string;
  kind: TokenKind;
  /** indentation in front of the character; the editor fills it in */
  indent: string;
}

export interface SpeedSample {
  second: number;
  wordsPerMinute: number;
}

export interface TypingState {
  status: "ready" | "running" | "finished";
  snippetIndex: number;
  typed: string;
  correctInEarlierSnippets: number;
  keystrokes: number;
  mistakes: number;
  missed: Record<string, number>;
  samples: SpeedSample[];
}

export type TypingEvent =
  | { type: "input"; value: string; characters: Character[] }
  | { type: "sample"; second: number; characters: Character[] }
  | { type: "finish" }
  | { type: "restart"; snippetIndex: number };

const CHARACTERS_PER_WORD = 5;

export const charactersFor = (code: string, language: SnippetLanguage["language"]): Character[] => {
  const characters: Character[] = [];
  let indent = "";
  let isLineStart = true;
  for (const { text, kind } of tokenize(code, language)) {
    for (const value of text) {
      if (isLineStart && value === " ") {
        indent += value;
        continue;
      }
      characters.push({ value, kind, indent });
      indent = "";
      isLineStart = value === "\n";
    }
  }
  return characters;
};

export const startState = (snippetIndex: number): TypingState => ({
  status: "ready",
  snippetIndex,
  typed: "",
  correctInEarlierSnippets: 0,
  keystrokes: 0,
  mistakes: 0,
  missed: {},
  samples: [],
});

const countCorrect = (typed: string, characters: Character[]): number =>
  characters.reduce((count, { value }, index) => count + (typed[index] === value ? 1 : 0), 0);

export const correctCharacters = (state: TypingState, characters: Character[]): number =>
  state.correctInEarlierSnippets + countCorrect(state.typed, characters);

export const wordsPerMinute = (characterCount: number, seconds: number): number =>
  seconds > 0 ? Math.round((characterCount / CHARACTERS_PER_WORD / seconds) * 60) : 0;

export const accuracy = ({ keystrokes, mistakes }: TypingState): number =>
  keystrokes ? Math.round(((keystrokes - mistakes) / keystrokes) * 100) : 100;

const applyInput = (state: TypingState, value: string, characters: Character[]): TypingState => {
  const typed = value.slice(0, characters.length);
  const next: TypingState = { ...state, status: "running", typed, missed: { ...state.missed } };
  for (let index = state.typed.length; index < typed.length; index += 1) {
    const expected = characters[index].value;
    next.keystrokes += 1;
    if (typed[index] === expected) continue;
    next.mistakes += 1;
    next.missed[expected] = (next.missed[expected] ?? 0) + 1;
  }
  if (typed.length < characters.length) return next;
  return {
    ...next,
    snippetIndex: state.snippetIndex + 1,
    typed: "",
    correctInEarlierSnippets: correctCharacters(next, characters),
  };
};

export const typingReducer = (state: TypingState, event: TypingEvent): TypingState => {
  switch (event.type) {
    case "restart":
      return startState(event.snippetIndex);
    case "input":
      return state.status === "finished" ? state : applyInput(state, event.value, event.characters);
    case "sample": {
      const speed = wordsPerMinute(correctCharacters(state, event.characters), event.second);
      return { ...state, samples: [...state.samples, { second: event.second, wordsPerMinute: speed }] };
    }
    case "finish":
      return { ...state, status: "finished" };
  }
};

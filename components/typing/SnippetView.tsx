import { useEffect, useRef } from "react";
import { TOKEN_STYLES } from "@/components/editor/tokenStyles";
import type { Character } from "@/lib/typing";

interface SnippetViewProps {
  characters: Character[];
  typed: string;
  isFocused: boolean;
}

const styleFor = ({ value, kind }: Character, typedValue: string | undefined): string => {
  if (typedValue === undefined) return "text-muted";
  if (typedValue === value) return TOKEN_STYLES[kind];
  return "rounded-sm bg-red/20 text-red underline decoration-2";
};

const visibleValue = (value: string, isWrong: boolean, isNext: boolean): string => {
  if (value !== "\n") return value;
  return isWrong || isNext ? "\u23ce\n" : "\n";
};

export function SnippetView({ characters, typed, isFocused }: SnippetViewProps) {
  const nextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typed) nextRef.current?.scrollIntoView({ block: "nearest" });
  }, [typed]);

  return (
    <pre id="snippet" className="min-h-[19rem] [font-variant-ligatures:none] whitespace-pre-wrap p-5 text-base leading-8 [overflow-wrap:anywhere] sm:text-lg sm:leading-8">
      <code>
        {characters.map((character, index) => {
          const isNext = index === typed.length;
          const isWrong = index < typed.length && typed[index] !== character.value;
          return (
            <span key={index}>
              {character.indent}
              <span ref={isNext ? nextRef : undefined} className={`relative scroll-mb-24 ${styleFor(character, typed[index])}`}>
                {isNext && isFocused && (
                  <span
                    aria-hidden="true"
                    className={`absolute -left-px bottom-0 top-0 w-0.5 bg-blue ${typed ? "" : "caret"}`}
                  />
                )}
                {visibleValue(character.value, isWrong, isNext)}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}

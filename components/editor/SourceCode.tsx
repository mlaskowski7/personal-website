import type { Language } from "@/lib/files";
import { splitIntoLines, tokenize } from "@/lib/highlight";
import { TOKEN_STYLES } from "./tokenStyles";

interface SourceCodeProps {
  source: string;
  language: Language;
}

export function SourceCode({ source, language }: SourceCodeProps) {
  const lines = splitIntoLines(tokenize(source, language));
  return (
    <pre className="max-w-[72rem] pb-28 pt-7 text-sm leading-7 lg:pb-14">
      <code>
        {lines.map((line, index) => (
          <span key={index} className="flex hover:bg-panel">
            <span aria-hidden="true" className="w-12 shrink-0 select-none pr-4 text-right text-xs leading-7 text-muted sm:w-16">
              {index + 1}
            </span>
            <span className="min-w-0 whitespace-pre-wrap pr-5 [overflow-wrap:anywhere]">
              {line.map(({ text, kind }, tokenIndex) => (
                <span key={tokenIndex} className={TOKEN_STYLES[kind]}>
                  {text}
                </span>
              ))}
              {"\n"}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}

import type { Language } from "./files";

export type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "function"
  | "type"
  | "key"
  | "heading"
  | "added";

export interface Token {
  text: string;
  kind: TokenKind;
}

const KEYWORDS = new Set(
  `abstract as assert async await bool break case catch class const continue data def default defer
  do else enum error except export extends false final finally fn for foreach from func function go
  if impl implements import in int interface internal is let long loop map match mod module mut namespace
  new nil None not null or output package pass private provider public pub raise range readonly record
  resource return select self static std str string struct switch this throw throws true True False try
  type use using var variable virtual void where while with yield usize u32 i32 f64 number boolean`.split(/\s+/)
);

const CODE_PATTERN =
  /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|`[^`]*`)|(\b\d[\w.]*)|([A-Za-z_]\w*)|(\s+|[^\w\s"`]+?)/g;
const HASH_COMMENT = /^#[^\n[]*$/;

const identifierKind = (word: string, code: string, end: number): TokenKind => {
  if (KEYWORDS.has(word)) return "keyword";
  if (code[end] === "(") return "function";
  return /^[A-Z][a-z]/.test(word) ? "type" : "plain";
};

const tokenizeCode = (code: string): Token[] =>
  [...code.matchAll(CODE_PATTERN)].map((match) => {
    const [text, comment, string, number, word] = match;
    if (comment) return { text, kind: "comment" };
    if (string) return { text, kind: "string" };
    if (number) return { text, kind: "number" };
    if (word) return { text, kind: identifierKind(word, code, match.index + text.length) };
    return { text, kind: "plain" };
  });

const tokenizeJson = (code: string): Token[] =>
  [...code.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|(true|false|null)|(-?\d[\d.]*)|([^"\w]+|\w)/g)].flatMap(
    ([text, string, colon, literal, number]): Token[] => {
      if (string && colon) return [{ text: string, kind: "key" }, { text: colon, kind: "plain" }];
      if (string) return [{ text, kind: "string" }];
      if (literal) return [{ text, kind: "keyword" }];
      return [{ text, kind: number ? "number" : "plain" }];
    }
  );

const tokenizeLine = (line: string): Token[] => {
  if (/^#+ /.test(line)) return [{ text: line, kind: "heading" }];
  if (line.trimStart().startsWith("+ ")) return [{ text: line, kind: "added" }];
  if (line === "---" || HASH_COMMENT.test(line)) return [{ text: line, kind: "comment" }];
  const field = /^([a-zA-Z]+:)( .*)$/.exec(line);
  if (field) return [{ text: field[1], kind: "key" }, { text: field[2], kind: "string" }];
  const commit = /^(commit )(\w+)(.*)$/.exec(line);
  if (commit) {
    return [
      { text: commit[1], kind: "keyword" },
      { text: commit[2], kind: "number" },
      { text: commit[3], kind: "function" },
    ];
  }
  return [{ text: line, kind: "plain" }];
};

const tokenizeProse = (text: string): Token[] =>
  text
    .split("\n")
    .flatMap((line, index): Token[] =>
      index === 0 ? tokenizeLine(line) : [{ text: "\n", kind: "plain" }, ...tokenizeLine(line)]
    );

export const tokenize = (code: string, language: Language): Token[] => {
  if (language === "JSON") return tokenizeJson(code);
  if (language === "Markdown" || language === "Git log") return tokenizeProse(code);
  return tokenizeCode(code);
};

export const splitIntoLines = (tokens: Token[]): Token[][] => {
  const lines: Token[][] = [[]];
  for (const { text, kind } of tokens) {
    text.split("\n").forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind });
    });
  }
  return lines;
};

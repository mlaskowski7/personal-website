import type { TokenKind } from "@/lib/highlight";

export const TOKEN_STYLES: Record<TokenKind, string> = {
  plain: "text-ink",
  comment: "text-muted",
  string: "text-green",
  keyword: "text-purple",
  number: "text-orange",
  function: "text-blue",
  type: "text-cyan",
  key: "text-cyan",
  heading: "font-bold text-blue",
  added: "text-green",
};

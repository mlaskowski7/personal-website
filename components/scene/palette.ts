import type { TokenKind } from "@/lib/highlight";
import type { Theme } from "@/lib/theme";

export interface ScenePalette {
  ground: string;
  sky: string;
  hull: string;
  wing: string;
  canopy: string;
  glow: string;
  tokens: Record<TokenKind, string>;
  mistake: string;
}

export const PALETTES: Record<Theme, ScenePalette> = {
  light: {
    ground: "#e4e8f4",
    sky: "#fafafc",
    hull: "#39436b",
    wing: "#2a3154",
    canopy: "#38bdf8",
    glow: "#2f7bff",
    mistake: "#d92d3a",
    tokens: {
      plain: "#4a5270",
      comment: "#98a0b8",
      string: "#1f9443",
      keyword: "#8a4be6",
      number: "#d96a12",
      function: "#2563eb",
      type: "#0b87ac",
      key: "#0b87ac",
      heading: "#2563eb",
      added: "#1f9443",
    },
  },
  dark: {
    ground: "#1d2036",
    sky: "#1a1b26",
    hull: "#6d79ad",
    wing: "#4a5486",
    canopy: "#7dcfff",
    glow: "#73daff",
    mistake: "#ff6b86",
    tokens: {
      plain: "#c0caf5",
      comment: "#5a648f",
      string: "#9ece6a",
      keyword: "#bb9af7",
      number: "#ff9e64",
      function: "#7aa2f7",
      type: "#7dcfff",
      key: "#7dcfff",
      heading: "#7aa2f7",
      added: "#9ece6a",
    },
  },
};

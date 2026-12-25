import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        deck: "var(--deck)",
        raised: "var(--raised)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        control: "var(--control)",
        link: "var(--link)",
        pool: "var(--pool)",
        "on-pool": "var(--on-pool)",
        "on-pool-muted": "var(--on-pool-muted)",
        "pool-line": "var(--pool-line)",
        ball: "var(--ball)",
        "ball-press": "var(--ball-press)",
        "on-ball": "var(--on-ball)",
      },
      fontFamily: {
        sans: ["var(--font-text)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Arial Narrow", "sans-serif"],
      },
      maxWidth: { page: "76rem" },
    },
  },
  plugins: [],
};

export default config;

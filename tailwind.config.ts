import type { Config } from "tailwindcss";

const token = (name: string): string => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        editor: token("bg"),
        panel: token("bg2"),
        raised: token("bg3"),
        line: token("border"),
        control: token("control"),
        ink: token("fg"),
        muted: token("muted"),
        blue: token("blue"),
        purple: token("purple"),
        green: token("green"),
        orange: token("orange"),
        red: token("red"),
        yellow: token("yellow"),
        cyan: token("cyan"),
        action: token("action"),
        "on-action": token("on-action"),
        status: token("status"),
        "on-status": token("on-status"),
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      spacing: { title: "3rem", tabs: "2.5rem", crumbs: "2.5rem", status: "1.75rem" },
    },
  },
  plugins: [],
};

export default config;

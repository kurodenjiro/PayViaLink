import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          soft: "rgb(var(--accent-soft) / <alpha-value>)",
        },
        muted: "rgb(var(--muted) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "sans-serif"],
        display: ["var(--font-instrument-serif)", "serif"],
      },
      boxShadow: {
        float: "0 24px 80px rgba(15, 23, 31, 0.12)",
        soft: "0 12px 40px rgba(15, 23, 31, 0.08)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, rgba(24, 30, 34, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24, 30, 34, 0.06) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;

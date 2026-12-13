import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Exact v2 color system extracted from langchain.com CSS custom properties
        "lc-dark-900": "#030710",
        "lc-dark-850": "#05070b",
        "lc-dark-800": "#0d1322",
        "lc-dark-700": "#161f34",
        "lc-dark-600": "#2f4b68",
        "lc-dark-500": "#40668d",
        "lc-cobalt": "#006ddd",
        "lc-light-300": "#f2faff",
        "lc-light-400": "#e5f4ff",
        "lc-light-500": "#cce9ff",
        "lc-light-600": "#b2deff",
        "lc-light-800": "#99d3ff",
        "lc-light-900": "#7fc8ff",
        "lc-cyan": "#7dc8ff",
        "lc-stroke": "#dae1e6",
        "lc-purple-700": "#d5c3f7",
        "lc-purple-800": "#7e65ae",
        "lc-violet-400": "#beb4fd",
        "lc-green-400": "#1d3d3c",
        "lc-success": "#027a48",
        "lc-error": "#b42318",
      },
      fontFamily: {
        display: ["var(--font-display)", "Manrope", "Tahoma", "sans-serif"],
        mono: ["var(--font-mono)", "IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        "lc-glow": "0 0 20px 2px rgba(127, 200, 255, 0.30)",
        "lc-card": "0 20px 60px -15px rgba(3, 7, 16, 0.65)",
      },
    },
  },
  plugins: [],
};

export default config;

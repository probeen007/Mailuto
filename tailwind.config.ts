import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1b1740", soft: "#57527a" },
        paper: "#f6f5fc",
        line: "#dfdbf0",
        // Brand violet, taken from the logo
        primary: {
          50: "#f3f1ff", 100: "#e9e5ff", 200: "#d5ceff", 300: "#b7abff", 400: "#937eff",
          500: "#7455fa", 600: "#5b36ee", 700: "#4b28ce", 800: "#3e23a7", 900: "#2a1a6e",
        },
        // Marigold: illustration colour and small highlights, never for buttons
        accent: {
          50: "#fff8e6", 100: "#ffedbd", 200: "#ffdf85", 300: "#ffd052", 400: "#ffc02e",
          500: "#f5a800", 600: "#a86400", 700: "#8a5200", 800: "#6b4000", 900: "#4d2e00",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "slide-up": "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) backwards",
        "scale-in": "scaleIn 0.2s ease-out",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { transform: "translateY(14px)", opacity: "0" }, "100%": { transform: "none", opacity: "1" } },
        scaleIn: { "0%": { transform: "translateY(10px) scale(0.98)", opacity: "0" }, "100%": { transform: "none", opacity: "1" } },
      },
    },
  },
  plugins: [],
};
export default config;

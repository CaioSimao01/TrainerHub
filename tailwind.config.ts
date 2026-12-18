import type { Config } from "tailwindcss";

// Tokens da identidade visual TrainerHub
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        noite: "#0E2A2F",
        hub: "#13A89E",
        volt: "#C8F560",
        coral: "#FF6B4A",
        menta: "#DFF3EE",
        nevoa: "#F2F5F4",
      },
      fontFamily: {
        sans: ["var(--font-barlow)", "system-ui", "sans-serif"],
        cond: ["var(--font-cond)", "var(--font-barlow)", "sans-serif"],
      },
      borderRadius: { xl2: "20px" },
    },
  },
  plugins: [],
};

export default config;

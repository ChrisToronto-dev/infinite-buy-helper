import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        paper: "#f7f4ee",
        mint: "#2f9e75",
        coral: "#ef6a4f",
        steel: "#3f6f8f",
      },
      boxShadow: {
        soft: "0 14px 40px rgba(23, 33, 43, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;

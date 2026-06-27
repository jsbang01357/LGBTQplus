import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        violet: "#6457A6",
        mint: "#68B7A3",
        safety: "#B42318"
      }
    }
  },
  plugins: []
};

export default config;

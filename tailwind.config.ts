import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f3efe7",
        graphite: "#171816",
        mist: "#ece6dc",
        copper: "#a35f2b",
        signal: "#1ca97c",
        ember: "#b44a2d",
        line: "rgba(23,24,22,0.08)"
      },
      boxShadow: {
        panel: "0 18px 48px rgba(20, 20, 18, 0.08)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(23,24,22,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(23,24,22,0.05) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;

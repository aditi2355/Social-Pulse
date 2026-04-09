import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./store/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: "#4A90D9",
        ink: "#1A3A5C",
        accent: "#F5A623",
        canvas: "#F0F4F8",
        card: "#FFFFFF",
        slatebg: "#0F172A",
        slatecard: "#1E293B"
      },
      borderRadius: {
        xl: "12px",
        lg: "8px",
        md: "6px"
      },
      boxShadow: {
        card: "0 4px 16px rgba(0,0,0,0.06)"
      },
      animation: {
        shimmer: "shimmer 1.8s linear infinite",
        fadeUp: "fadeUp 200ms ease-out forwards"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};

export default config;

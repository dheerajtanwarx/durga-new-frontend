import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Admin surface tokens — CSS variables so light/dark swap in one place
        // (defined in globals.css under .admin-root / .admin-root.dark).
        app: "rgb(var(--app) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        elevated: "rgb(var(--elevated) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          soft: "rgb(var(--ink-soft) / <alpha-value>)",
          muted: "rgb(var(--ink-muted) / <alpha-value>)",
        },
        // Ivory / cream base
        ivory: {
          DEFAULT: "#F8F4EE",
          50: "#FCFAF6",
          100: "#F8F4EE",
          200: "#EFE7DA",
          300: "#E4D8C4",
        },
        // Burgundy / wine — CTAs, highlights, accents
        burgundy: {
          DEFAULT: "#6D1F32",
          deep: "#551626",
          light: "#8A2A40",
          soft: "#A64158",
          50: "#F5E7EB",
        },
        // Soft gold — fine accents, thread, glints
        gold: {
          DEFAULT: "#C8A165",
          light: "#DCC191",
          deep: "#A67C3D",
        },
        // Dark charcoal — text
        charcoal: {
          DEFAULT: "#2C2C2C",
          soft: "#4A4744",
          muted: "#7B756C",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        label: "0.28em",
      },
      boxShadow: {
        soft: "0 24px 60px -28px rgba(44, 44, 44, 0.25)",
        lift: "0 40px 90px -40px rgba(44, 44, 44, 0.4)",
        card: "0 18px 40px -24px rgba(109, 31, 50, 0.28)",
        goldglow: "0 0 0 1px rgba(200, 161, 101, 0.4), 0 20px 50px -24px rgba(200, 161, 101, 0.4)",
      },
      transitionTimingFunction: {
        lux: "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-expo": "cubic-bezier(0.19, 1, 0.22, 1)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        kenburns: {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.12) translate(-1.5%, -1%)" },
        },
      },
      animation: {
        shimmer: "shimmer 3.5s linear infinite",
        marquee: "marquee 30s linear infinite",
        float: "float 6s ease-in-out infinite",
        kenburns: "kenburns 14s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;

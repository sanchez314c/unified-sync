/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0a0b0e",
        surface: "#111214",
        card: {
          DEFAULT: "#141518",
          hover: "#1a1b1f",
        },
        sidebar: "#0d0e10",
        tertiary: "#18191c",
        teal: {
          accent: "#14b8a6",
          dim: "rgba(20, 184, 166, 0.12)",
          glow: "rgba(20, 184, 166, 0.25)",
          hover: "#0d9488",
        },
        cyan: {
          accent: "#06b6d4",
          dim: "rgba(6, 182, 212, 0.15)",
        },
        purple: {
          accent: "#8b5cf6",
          dim: "rgba(139, 92, 246, 0.15)",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "14px",
        button: "10px",
        input: "10px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};

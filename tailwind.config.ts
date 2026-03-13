import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: "#fffdf0",
          100: "#fffacc",
          200: "#fff38a",
          300: "#ffe747",
          400: "#ffd70a",
          500: "#f0b429",
          600: "#d4920f",
          700: "#b36a0a",
          800: "#915210",
          900: "#784413",
          950: "#462300",
        },
        dark: {
          50: "#f6f6f6",
          100: "#e7e7e7",
          200: "#d1d1d1",
          300: "#b0b0b0",
          400: "#888888",
          500: "#6d6d6d",
          600: "#5d5d5d",
          700: "#4f4f4f",
          800: "#454545",
          900: "#3d3d3d",
          950: "#1a1a1a",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-gold": "linear-gradient(135deg, #f0b429 0%, #d4920f 100%)",
        "gradient-dark": "linear-gradient(180deg, #1a1a1a 0%, #0d0d0d 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

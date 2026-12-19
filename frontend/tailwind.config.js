import daisyui from "daisyui";
import daisyUIThemes from "daisyui/src/theming/themes";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Heebo Variable", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [daisyui],

  daisyui: {
    themes: [
      "light",
      {
        black: {
          ...daisyUIThemes["black"],
          // More-Ways palette, built around the logo's #332c40
          primary: "#7c5ce0",
          secondary: "#332c40",
          accent: "#b9a5ff",
          "base-100": "#14111b",
          "base-200": "#1f1a2a",
          "base-300": "#332c40",
          "base-content": "#f3f0f8",
        },
      },
    ],
  },
};
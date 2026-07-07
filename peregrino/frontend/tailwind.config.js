/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#182420",
        paper: "#F1EFE4",
        paper2: "#E7E4D4",
        teal: {
          DEFAULT: "#123F3A",
          light: "#1E5951",
          dark: "#0C2B27",
        },
        ochre: {
          DEFAULT: "#C17F2A",
          light: "#D89A48",
          dark: "#96611D",
        },
        clay: "#A5573D",
        sage: "#E9ECDF",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'IBM Plex Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};

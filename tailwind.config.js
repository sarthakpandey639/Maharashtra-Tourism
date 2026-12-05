/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./data/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#16372f",
        leaf: "#bddd8c",
        cream: "#f6f5ee",
      },
      fontFamily: {
        display: ["Cambria", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

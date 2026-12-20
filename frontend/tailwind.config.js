/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        brand: {
          purple: "#7C3AED",
          purpleLight: "#8B5CF6",
          blue: "#3B82F6",
          teal: "#14B8A6",
        },
      },
    },
  },
  plugins: [],
};

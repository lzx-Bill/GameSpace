/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0b0f1a",
        accent: "#7c5cff"
      },
      boxShadow: {
        glow: "0 0 20px rgba(124,92,255,0.6)"
      }
    }
  },
  plugins: []
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "progress-72": {
          from: { width: "0" },
          to: { width: "72%" },
        },
        "progress-84": {
          from: { width: "0" },
          to: { width: "84%" },
        },
      },
      animation: {
        "fade-up": "fade-up 650ms cubic-bezier(0.2, 0.7, 0.2, 1) both",
        "float-soft": "float-soft 7s ease-in-out infinite",
        "progress-72": "progress-72 900ms ease-out both",
        "progress-84": "progress-84 900ms ease-out both",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF6B6B",
          light: "#FF9B8A",
          dark: "#D94F56",
        },
        background: {
          DEFAULT: "#FFF8ED",
          light: "#FFFDF8",
          lighter: "#F2E8D5",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          light: "#FFF1CD",
        },
        text: {
          primary: "#26324A",
          secondary: "#68738A",
          tertiary: "#99A1AF",
        },
        accent: {
          DEFAULT: "#55CBCD",
          red: "#FF6B6B",
          yellow: "#FFD166",
          blue: "#5B8DEF",
          green: "#71C48A",
        },
      },
    },
  },
  plugins: [],
};

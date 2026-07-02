/** @type {import("tailwindcss").Config} */

module.exports = {
  prefix: "tw-",
  content: [
    "./apps/**/*.{html,ts}",
    "./libs/**/*.{html,ts}"
  ],
  safelist: [
    // From both configs
    { pattern: /grid-cols-./ },
    "tw-rounded-lg",
    "tw-text-primary-default",
    "tw-border",
    "tw-border-natural-light",
    "tw--mt-6",
    "tw--mt-2",
    "tw-bg-white",
  ],
  theme: {
    boxShadow: {
      none: "0 0 #0000",
      sm: "0px 1px 2px 0px rgba(16, 24, 40, 0.06), 0px 1px 3px 0px rgba(16, 24, 40, 0.10)",
      md: "0px 2px 4px -2px rgba(16, 24, 40, 0.06), 0px 4px 8px -2px rgba(16, 24, 40, 0.10)",
      lg: "0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)",
      xl: "0px 8px 8px -4px rgba(16, 24, 40, 0.03), 0px 20px 24px -4px rgba(16, 24, 40, 0.08)",
    },
    fontSize: {
      xs: ["10px", "1.33"],
      sm: ["12px", "1.33"],
      base: ["14px", "1.425"],
      lg: ["16px", "1.5"],
      "3xl": ["24px", "1.5"],
      "4xl": ["30px", "1.5"],
      "5xl": ["36px", "1.5"]
    },
    colors: {
      // [Basic]
      inherit: "inherit",
      current: "currentColor",
      transparent: "transparent",
      light: "var(--light, #ffffff)",
      // [Background]
      background: "var(--background)",
      card: "var(--card)",
      highlight: "var(--highlight)",
      natural: "var(--natural)",
      "natural-light": "var(--natural-light)",
      // [Foreground]
      "primary-text": "var(--primary-text)",
      "primary-default": "var(--primary-default)",
      "secondary-text": "var(--secondary-text)",
      "hint-text": "var(--hint-text)",
      divider: "var(--divider)",
      black: "#000",
      white: "#FFFFFF",
      "fb-warn": "var(--warn-error)",
      "shark-gray-25": "#f5f5f5",
      "blue-500": "var(--blue-500)",
      "blue-600": "var(--blue-600)",
      "activated-row": "var(--activated-row)",
      // [Palettes]
      "fb-primary": {
        default: "var(--primary-400)",
        50: "var(--primary-50)",
        100: "var(--primary-100)",
        200: "var(--primary-200)",
        300: "var(--primary-300)",
        400: "var(--primary-400)",
        500: "var(--primary-500)",
        600: "var(--primary-600)",
        700: "var(--primary-700)",
        800: "var(--primary-800)",
        900: "var(--primary-900)",
      },
      "fb-accent": {
        default: "var(--accent-400)",
        25: "var(--accent-50)",
        50: "var(--accent-50)",
        100: "var(--accent-100)",
        200: "var(--accent-200)",
        300: "var(--accent-300)",
        400: "var(--accent-400)",
        500: "var(--accent-500)",
        600: "var(--accent-600)",
        700: "var(--accent-700)",
        800: "var(--accent-800)",
        900: "var(--accent-900)",
        1000: "var(--accent-900)"
      },
    },
    extend: {
      content: {
        blank: ""
      },
      backgroundImage: {}
    }
  },
  darkMode: ["class", "[data-dark-mode=\"false\"]"]
};

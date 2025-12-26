// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        // This is the animation for the background gradient
        'gradient-shift': {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        },
        // You can remove 'pulse-glow' and 'border-glow' if you don't need them elsewhere
        // 'pulse-glow': { /* ... */ }, 
      },
      animation: {
        'gradient-pulse': 'gradient-shift 8s ease infinite', // Using 8s for a slow, subtle background shift
        // You can remove 'border-glow' if you don't need it elsewhere
        // 'border-glow': 'pulse-glow 3s ease-in-out infinite', 
      },
    },
  },
  plugins: [],
};
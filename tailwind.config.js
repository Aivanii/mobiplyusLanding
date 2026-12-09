/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Commissioner', 'sans-serif'],
        display: ['Unbounded', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      boxShadow: {
        soft: '0 28px 90px rgba(34, 39, 31, .10)',
        violet: '0 18px 45px rgba(117, 82, 214, .22)',
      },
    },
  },
  plugins: [],
}

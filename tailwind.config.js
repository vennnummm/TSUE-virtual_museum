/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          300: '#e8cf8a',
          400: '#d9b45b',
          500: '#c9a227',
          600: '#a9861f',
        },
        ivory: '#f3ead8',
        walnut: '#4a2f1d',
        ink: '#0e0b08',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

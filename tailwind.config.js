/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#04070f',
          900: '#0a1020',
          800: '#111a31',
          700: '#1a2747',
          200: '#c4d2ee',
          100: '#dde8ff',
        },
        accent: {
          500: '#59e1ff',
          600: '#2bc8ec',
        },
      },
      boxShadow: {
        glass: '0 10px 40px rgba(0, 0, 0, 0.35)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.5s linear infinite',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand palette is driven by CSS variables that the React app rewrites
        // at boot time using the restaurant's primary color from /restaurant.
        // Defaults (in index.css) match the original orange palette.
        brand: {
          50:  'rgb(var(--brand-50)  / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          200: 'rgb(var(--brand-200) / <alpha-value>)',
          300: 'rgb(var(--brand-300) / <alpha-value>)',
          400: 'rgb(var(--brand-400) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          800: 'rgb(var(--brand-800) / <alpha-value>)',
          900: 'rgb(var(--brand-900) / <alpha-value>)',
        },
        ink: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          500: '#64748b',
          700: '#334155',
          900: '#0f172a',
        },
      },
      fontFamily: {
        display: ['Alata', 'Tajawal', '"IBM Plex Sans Arabic"', 'ui-sans-serif', 'sans-serif'],
        sans: ['Alata', 'Tajawal', '"IBM Plex Sans Arabic"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        alata: ['Alata', 'ui-sans-serif', 'sans-serif'],
        tajawal: ['Tajawal', 'ui-sans-serif', 'sans-serif'],
        arabic: ['"IBM Plex Sans Arabic"', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -8px rgba(15, 23, 42, 0.15)',
      },
    },
  },
  plugins: [],
};

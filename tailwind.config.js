/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand red from the design (CTAs, highlights, logo "Maroc")
        primary: {
          DEFAULT: '#E11B2E',
          dark: '#C41425',
          soft: '#FDE8EA',
        },
        // Dynamic accent color — every storefront can override it through
        // the --accent-rgb CSS variable; the platform default is the brand red.
        accent: 'rgb(var(--accent-rgb, 225 27 46) / <alpha-value>)',
        navy: {
          DEFAULT: '#1B2437',
          dark: '#151C2C',
          deep: '#0F1524',
          light: '#2A3448',
          black: '#0B111E',
        },
        surface: '#ECEEF1',
        edge: '#D9DCE1',
        whatsapp: '#25D366',
      },
      fontFamily: {
        sans: ['Tajawal', 'Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Tajawal', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px rgba(15, 21, 36, 0.08)',
        lift: '0 16px 40px rgba(15, 21, 36, 0.18)',
        pill: '0 6px 18px rgba(225, 27, 46, 0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        toast: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s ease-out both',
        'fade-in': 'fade-in .4s ease-out both',
        'scale-in': 'scale-in .22s ease-out both',
        toast: 'toast .3s ease-out both',
      },
    },
  },
  plugins: [],
};

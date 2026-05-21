/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Forest green — school primary
        primary: {
          50:  '#eef6f0',
          100: '#d4e8db',
          200: '#a9d1b7',
          300: '#7bb992',
          400: '#52a06e',
          500: '#2d7d4c',
          600: '#2d7d4c',
          700: '#256b40',
          800: '#1d5734',
          900: '#12331f',
        },
        // Soft sage-tinted neutrals (comfortable light mode)
        slate: {
          50:  '#f2f5f3',
          100: '#e4eae6',
          200: '#d4dcd7',
          300: '#b8c5bc',
          400: '#8fa396',
          500: '#6b8474',
          600: '#526b5c',
          700: '#3f5246',
          800: '#2d3d34',
          900: '#1e2a24',
          950: '#141c18',
        },
        gray: {
          50:  '#f2f5f3',
          100: '#e4eae6',
          200: '#d4dcd7',
          300: '#b8c5bc',
          400: '#8fa396',
          500: '#6b8474',
          600: '#526b5c',
          700: '#3f5246',
          800: '#2d3d34',
          900: '#1e2a24',
          950: '#141c18',
        },
        // Cards & panels — not harsh pure white
        surface: {
          DEFAULT: '#f2f5f3',
          soft:    '#f7faf8',
          card:    '#f9fbf9',
          elevated:'#fbfcfb',
        },
        dark: {
          950: '#0a0f0c',
          900: '#111916',
          800: '#1a2420',
          700: '#243029',
          600: '#2d3d35',
          500: '#4a6358',
          400: '#7bb992',
          300: '#a9d1b7',
        },
      },
      animation: {
        'fade-in':       'fadeIn 0.6s ease-out forwards',
        'fade-in-up':    'fadeInUp 0.6s ease-out forwards',
        'fade-in-down':  'fadeInDown 0.5s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.5s ease-out forwards',
        'slide-in-right':'slideInRight 0.5s ease-out forwards',
        'scale-in':      'scaleIn 0.4s ease-out forwards',
        'float':         'float 6s ease-in-out infinite',
        'pulse-slow':    'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn:      { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        fadeInUp:    { '0%': { opacity: '0', transform: 'translateY(20px)' },  '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeInDown:  { '0%': { opacity: '0', transform: 'translateY(-10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideInLeft: { '0%': { opacity: '0', transform: 'translateX(-20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        slideInRight:{ '0%': { opacity: '0', transform: 'translateX(20px)' },  '100%': { opacity: '1', transform: 'translateX(0)' } },
        scaleIn:     { '0%': { opacity: '0', transform: 'scale(0.95)' },       '100%': { opacity: '1', transform: 'scale(1)' } },
        float:       { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [],
}

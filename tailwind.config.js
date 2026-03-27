/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#f8f4ed',
        cream: '#fffaf5',
        text: '#3f2c2a',
        muted: '#6b5e5a',
        gold: '#d4af77',
        goldDark: '#c19a5f',
        blush: '#e8c7c8',
        blushSoft: '#f5d7d8',
        divider: '#e5d9d0',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 18px 40px rgba(212, 175, 119, 0.22)',
      },
      keyframes: {
        rotateSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        flipPop: {
          '0%': { transform: 'perspective(700px) rotateX(0deg) scale(1)' },
          '35%': { transform: 'perspective(700px) rotateX(-80deg) scale(0.94)' },
          '70%': { transform: 'perspective(700px) rotateX(15deg) scale(1.04)' },
          '100%': { transform: 'perspective(700px) rotateX(0deg) scale(1)' },
        },
        floatSoft: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        rotateSlow: 'rotateSlow 8s linear infinite',
        flipPop: 'flipPop 700ms ease-in-out',
        floatSoft: 'floatSoft 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

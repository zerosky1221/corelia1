/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#15110E',
          secondary: '#1C1713',
          card: '#2A221D',
        },
        accent: {
          copper: '#C47A5A',
          'copper-hover': '#B56B4C',
        },
        success: '#7E9E91',
        warning: '#D4A373',
        error: '#B15C5C',
        text: {
          primary: '#F3EDE6',
          secondary: '#B9AEA3',
        },
        border: '#3A312B',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Cormorant', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '18px',
        button: '14px',
        input: '14px',
        pill: '999px',
      },
      boxShadow: {
        card: '0 8px 24px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};

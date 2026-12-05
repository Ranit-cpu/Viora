/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {


      colors: {
        brand: {
          DEFAULT: '#7047EB',
          dark: '#5932CF',
          soft: '#A77BFF',
          tint: '#F0EBFF',
        },
        plum: '#291541',
        aqua: '#48D9CE',
        canvas: '#F5F2FC',
        ink: '#251B35',
        muted: '#777187',
        line: '#EAE5F3',
        success: '#20B981',
        warning: '#F4B740',
        danger: '#EF476F',
      },

      fontFamily: { sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 4px 24px rgba(41, 21, 65, 0.045)',
        elevated: '0 12px 40px rgba(70, 45, 130, 0.10)',
        purple: '0 8px 24px rgba(112, 71, 235, 0.22)',
      },
    },
  },
  plugins: [],
}

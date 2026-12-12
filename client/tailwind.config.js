/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef7ee',
          100: '#fdedd6',
          200: '#fad7ac',
          300: '#f6ba77',
          400: '#f1943e',
          500: '#ed7416', // Vibrant rural saffron/orange
          600: '#de590c',
          700: '#b8410d',
          800: '#933412',
          900: '#772d12',
        },
        gramGreen: {
          50: '#f2f9f4',
          100: '#e1f2e6',
          500: '#229e54',
          600: '#197f42',
          700: '#166436',
        }
      },
    },
  },
  plugins: [],
}

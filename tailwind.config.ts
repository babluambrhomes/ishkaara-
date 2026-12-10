import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'gray-light': '#FAF9F7',
        main: '#5C2B06',
        secondary: '#F7E6DC',
        oranges: '#E7B21B',
        dark: '#000000',
        light: '#FFFFFF',
      },
      borderRadius: {
        lg: '0',
        md: '0',
        sm: '0',
      },
      fontFamily: {
        sans: [
          'var(--font-sans)',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'sans-serif',
        ],
        display: ['var(--font-display)', 'Georgia', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgb(60 30 10 / 0.08), 0 6px 20px -6px rgb(60 30 10 / 0.1)',
        lift: '0 16px 40px -12px rgb(60 20 8 / 0.25)',
        'inner-soft': 'inset 0 1px 2px rgb(60 30 10 / 0.06)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config

export default config

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    path.join(__dirname, 'index.html'),
    path.join(__dirname, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0D',
        'ink-secondary': '#6B6870',
        paper: '#FFFFFF',
        'paper-muted': '#F7F7F9',
        'paper-subtle': '#F4F4F6',
        border: '#E9E9EC',
        brand: {
          DEFAULT: '#9C2FF1',
          dark: '#352673',
          tint: '#F3E6FC',
          'tint-soft': '#F5EEFF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

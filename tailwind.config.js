/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
      },
      colors: {
        crt: {
          bg: '#0d0d12',
          panel: '#16161f',
          grid: '#1f1f2e',
          snake: '#5cff5c',
          snakeDark: '#1f8f1f',
          food: '#ff4d4d',
          foodDark: '#8f1f1f',
          text: '#e8e8f0',
          accent: '#ffd23f',
        },
      },
      boxShadow: {
        'pixel': '4px 4px 0 0 rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
}

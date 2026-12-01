/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Space Grotesk"', '"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#111111',
        cardOlive: '#1C1D18',
        onyx: '#0B0B0B',
        chartreuse: {
          DEFAULT: '#B5C200',
          hover: '#C7D600',
          moss: '#7E8700',
        },
        offWhite: '#F2F2F2',
        ash: '#9A9B94',
        dimSlate: '#6B6C66',
        inputBorder: '#2A2B26',
      },
      letterSpacing: {
        tightTitle: '-0.03em',
      },
    },
  },
  plugins: [],
};

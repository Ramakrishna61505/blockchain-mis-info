/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: '#040805',
        sidebar: '#070D09',
        surface: '#0A120D',
        hairline: '#163320',
        phosphor: '#22FF77',
        amberTerm: '#F59E0B',
        sage: '#7A9984',
        mutedPerm: '#4B6B55',
      },
      letterSpacing: {
        tightTitle: '-0.02em',
      },
    },
  },
  plugins: [],
};

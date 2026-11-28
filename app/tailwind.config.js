/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#DDD7CC',
        sidebar: '#D1C9BC',
        hairline: '#C2B9AA',
        obsidian: {
          DEFAULT: '#12131A',
          divider: '#232530',
          muted: '#8E92A4',
        },
        slateLabel: '#6E7180',
        mint: {
          bg: '#D8F3DC',
          text: '#1B4332',
        },
      },
      letterSpacing: {
        tightTitle: '-0.02em',
      },
    },
  },
  plugins: [],
};

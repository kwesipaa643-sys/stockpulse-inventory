/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#14233A', soft: '#2B3E5A', mute: '#5B6B82' },
        paper: { DEFAULT: '#F2F5F8', card: '#FFFFFF', line: '#DCE3EB' },
        pulse: { DEFAULT: '#0F8B8D', dark: '#0B6B6D', tint: '#DDF1F1' },
        amber: { DEFAULT: '#B7791F', tint: '#FBEFD5' },
        brick: { DEFAULT: '#B8402B', tint: '#F8E1DB' },
        moss: { DEFAULT: '#2F7D4F', tint: '#DDF0E4' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

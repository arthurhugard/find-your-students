/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1B1F1D',
        charcoal: '#2A2E2B',
        ticket: '#F7F1E3',
        'ticket-line': '#E3D9C2',
        sage: '#5C7A5E',
        'sage-bg': '#E7EEE6',
        amber: '#D99A3D',
        'amber-bg': '#FBEED9',
        ember: '#C6482B',
        'ember-bg': '#F8DFD6',
      },
      fontFamily: {
        display: ['var(--font-oswald)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      borderRadius: {
        ticket: '4px',
      },
    },
  },
  plugins: [],
};

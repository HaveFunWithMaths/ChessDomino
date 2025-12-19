/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Soft greys, off-whites, and muted slate blues
        'grid': {
          'bg': '#e8eaed',
          'cell': '#d1d5db',
          'inner': '#c4c9d1',
          'border': '#9ca3af',
        },
        'slate': {
          '50': '#f8fafc',
          '100': '#f1f5f9',
          '200': '#e2e8f0',
          '300': '#cbd5e1',
          '400': '#94a3b8',
          '500': '#64748b',
          '600': '#475569',
          '700': '#334155',
          '800': '#1e293b',
          '900': '#0f172a',
        },
        'domino': {
          'primary': '#475569',
          'hover': '#334155',
          'active': '#1e293b',
        },
        'checkerboard': {
          'black': '#1e293b',
          'white': '#f1f5f9',
        }
      },
      boxShadow: {
        'neumorphic-inset': 'inset 4px 4px 8px #b8bcc5, inset -4px -4px 8px #ffffff',
        'neumorphic': '6px 6px 12px #b8bcc5, -6px -6px 12px #ffffff',
        'domino': '4px 4px 10px rgba(0, 0, 0, 0.2)',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

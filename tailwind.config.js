/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        green: { DEFAULT: '#16a34a', dark: '#15803d', 50: '#f0fdf4', 100: '#dcfce7' },
        ink: '#1f2937',
        muted: '#6b7280',
        line: '#e5e7eb',
        page: '#f9fafb'
      },
      fontFamily: {
        exo: ['Exo', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif']
      },
      borderRadius: { card: '12px' }
    }
  },
  plugins: []
};

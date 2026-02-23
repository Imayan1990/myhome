/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Risk levels
        'risk-low': '#10b981',        // Green
        'risk-medium': '#f59e0b',     // Amber
        'risk-high': '#ef4444',       // Red
        'risk-critical': '#7c2d12',   // Dark red
        // Custom colors
        'primary': '#0ea5e9',
        'secondary': '#8b5cf6',
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}

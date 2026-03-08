/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'border-gray-500',
    'border-red-500',
    'border-blue-500',
    'bg-gray-600',
    'bg-red-600',
    'bg-blue-600',
    'bg-gray-500',
    'bg-red-500',
    'bg-blue-500',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

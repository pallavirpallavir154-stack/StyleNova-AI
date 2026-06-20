/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'luxury-bg': '#F6F7FB',        // Light Gray
        'luxury-card': '#FFFFFF',      // White
        'luxury-lavender': '#E9E6FF',  // Soft Lavender
        'luxury-purple': '#7C5CFF',    // Accent Purple
        'luxury-text': '#1F1E25',      // Premium dark slate for readability
        'luxury-pink': '#FF6B8B',      // Soft rose accent
        'luxury-accent-light': '#F5F3FF', // Soft purple background highlight
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'luxury': '0 20px 40px -15px rgba(138, 95, 166, 0.12)',
        'rosegold-glow': '0 10px 30px -5px rgba(212, 175, 55, 0.25)',
        'pink-glow': '0 10px 30px -5px rgba(244, 63, 94, 0.2)',
        'glass': '0 8px 32px 0 rgba(138, 95, 166, 0.05)',
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      }
    },
  },
  plugins: [],
}

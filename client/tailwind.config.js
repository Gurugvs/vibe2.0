/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vibe: {
          // Home
          'home-bg': '#08090B',
          'home-white': '#F5F3EF',
          'home-accent': '#FFC900',
          // Admin
          'admin-bg': '#000000',
          'admin-moss': '#6D8F63',
          'admin-accent': '#39FF88',
          // Anime
          'anime-bg': '#080808',
          'anime-silver': '#CDCBCA',
          'anime-crimson': '#D41514',
          // Games
          'games-bg': '#171717',
          'games-forest': '#06110C',
          'games-crimson': '#A31C1B',
          // Music
          'music-bg': '#2A2A2A',
          'music-silver': '#C0C0C0',
          'music-signal': '#E10600',
          // Movies
          'movies-bg': '#1B1E4A',
          'movies-stone': '#AFAEA2',
          'movies-crimson': '#D21319',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass-sm': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-lg': '0 12px 40px 0 rgba(0, 0, 0, 0.55)',
        'glow-gold': '0 0 25px -5px rgba(255, 201, 0, 0.4)',
        'glow-emerald': '0 0 25px -5px rgba(57, 255, 136, 0.4)',
        'glow-crimson': '0 0 25px -5px rgba(212, 21, 20, 0.4)',
        'glow-signal': '0 0 25px -5px rgba(225, 6, 0, 0.4)',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cinematic: {
          main: '#090B10',
          secondary: '#11141C',
          card: '#171B25',
          surface: '#1C2230',
          accent: '#D9A441',
          'accent-hover': '#ECC266',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-focus': 'rgba(217, 164, 65, 0.4)',
          'text-primary': '#FFFFFF',
          'text-secondary': '#A1A8B7',
          'text-muted': '#707889',
        },
        vibe: {
          // Home
          'home-bg': '#08090B',
          'home-white': '#F5F3EF',
          'home-accent': '#FFC900',
          // Admin
          'admin-bg': '#000000',
          'admin-moss': '#6D8F63',
          'admin-accent': '#39FF88',
          // Anime (Rose)
          'anime-bg': '#0A0A0F',
          'anime-silver': '#EDECEB',
          'anime-crimson': '#F43F5E',
          // Games (Neon Cyan)
          'games-bg': '#080F0A',
          'games-forest': '#06110C',
          'games-crimson': '#22D3EE',
          // Music (Purple)
          'music-bg': '#0E0B14',
          'music-silver': '#E0DEE4',
          'music-signal': '#A855F7',
          // Movies (Indigo)
          'movies-bg': '#0C0E1A',
          'movies-stone': '#AFAEA2',
          'movies-crimson': '#6366F1',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        manrope: ['Manrope', 'system-ui', 'sans-serif'],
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
        'glow-crimson': '0 0 25px -5px rgba(244, 63, 94, 0.4)',
        'glow-signal': '0 0 25px -5px rgba(168, 85, 247, 0.4)',
      }
    },
  },
  plugins: [],
}

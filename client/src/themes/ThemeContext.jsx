import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

export const THEME_CONFIG = {
  home: {
    id: 'home',
    name: 'Golden Vibe',
    bg: '#08090B',
    text: '#F5F3EF',
    accent: '#FFC900',
    surface: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.12)',
    glow: 'rgba(255, 201, 0, 0.35)',
    tag: 'VIBE HOME',
    description: 'Luxurious warm gold with obsidian deep blacks'
  },
  movies: {
    id: 'movies',
    name: 'Cinematic Indigo',
    bg: '#0C0E1A',
    text: '#F5F3EF',
    accent: '#6366F1',
    surface: 'rgba(99, 102, 241, 0.06)',
    border: 'rgba(99, 102, 241, 0.20)',
    glow: 'rgba(99, 102, 241, 0.30)',
    tag: 'CINEMATIC MOVIES',
    description: 'Deep navy midnight with electric indigo accents'
  },
  anime: {
    id: 'anime',
    name: 'Crimson Rose',
    bg: '#0A0A0F',
    text: '#EDECEB',
    accent: '#F43F5E',
    surface: 'rgba(244, 63, 94, 0.06)',
    border: 'rgba(244, 63, 94, 0.18)',
    glow: 'rgba(244, 63, 94, 0.30)',
    tag: 'ANIME ZONE',
    description: 'Vibrant cherry red with sharp high-contrast dark tones'
  },
  music: {
    id: 'music',
    name: 'Signal Purple',
    bg: '#0E0B14',
    text: '#E0DEE4',
    accent: '#A855F7',
    surface: 'rgba(168, 85, 247, 0.08)',
    border: 'rgba(168, 85, 247, 0.20)',
    glow: 'rgba(168, 85, 247, 0.30)',
    tag: 'SIGNAL MUSIC',
    description: 'Neon purple frequency with violet glassmorphism'
  },
  games: {
    id: 'games',
    name: 'Neon Cyan',
    bg: '#080F0A',
    text: '#F5F3EF',
    accent: '#22D3EE',
    surface: 'rgba(34, 211, 238, 0.06)',
    border: 'rgba(34, 211, 238, 0.20)',
    glow: 'rgba(34, 211, 238, 0.30)',
    tag: 'NEON GAMING',
    description: 'Cybernetic high-speed cyan with dark gaming matrix'
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    bg: '#07070B',
    text: '#FFFFFF',
    accent: '#FCEE0A',
    surface: 'rgba(252, 238, 10, 0.07)',
    border: 'rgba(252, 238, 10, 0.25)',
    glow: 'rgba(252, 238, 10, 0.40)',
    tag: 'CYBERPUNK',
    description: 'Night City electric yellow with high-octane glow'
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight OLED',
    bg: '#000000',
    text: '#F1F5F9',
    accent: '#38BDF8',
    surface: 'rgba(56, 189, 248, 0.06)',
    border: 'rgba(56, 189, 248, 0.22)',
    glow: 'rgba(56, 189, 248, 0.35)',
    tag: 'MIDNIGHT OLED',
    description: 'True pitch black OLED with ice sapphire blue'
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Ember',
    bg: '#0C0908',
    text: '#FFF7ED',
    accent: '#FB923C',
    surface: 'rgba(251, 146, 60, 0.07)',
    border: 'rgba(251, 146, 60, 0.22)',
    glow: 'rgba(251, 146, 60, 0.35)',
    tag: 'SUNSET EMBER',
    description: 'Warm glowing amber horizon and dusk tones'
  },
  emerald: {
    id: 'emerald',
    name: 'Matrix Emerald',
    bg: '#030A06',
    text: '#ECFDF5',
    accent: '#10B981',
    surface: 'rgba(16, 185, 129, 0.07)',
    border: 'rgba(16, 185, 129, 0.22)',
    glow: 'rgba(16, 185, 129, 0.35)',
    tag: 'MATRIX EMERALD',
    description: 'Futuristic radioactive emerald with organic digital neon'
  },
  admin: {
    id: 'admin',
    name: 'Terminal Control',
    bg: '#000000',
    surface: 'rgba(109, 143, 99, 0.15)',
    accent: '#39FF88',
    text: '#F5F3EF',
    border: 'rgba(109, 143, 99, 0.4)',
    glow: 'rgba(57, 255, 136, 0.35)',
    tag: 'ADMIN CONTROL',
    description: 'Command center high-security emerald interface'
  }
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const location = useLocation();

  // 'auto' = sync dynamically with current route; or custom theme id (e.g., 'cyberpunk', 'games')
  const [userChoice, setUserChoice] = useState(() => {
    return localStorage.getItem('vibe_user_theme_choice') || 'auto';
  });

  const [currentTheme, setCurrentTheme] = useState('home');

  // Compute theme when route changes or user selects
  useEffect(() => {
    let resolved = 'home';

    if (userChoice !== 'auto' && THEME_CONFIG[userChoice]) {
      resolved = userChoice;
    } else {
      const path = location.pathname;
      if (path.startsWith('/admin')) {
        resolved = 'admin';
      } else if (path.startsWith('/movies')) {
        resolved = 'movies';
      } else if (path.startsWith('/anime')) {
        resolved = 'anime';
      } else if (path.startsWith('/music')) {
        resolved = 'music';
      } else if (path.startsWith('/games')) {
        resolved = 'games';
      } else {
        resolved = 'home';
      }
    }

    setCurrentTheme(resolved);
    document.documentElement.setAttribute('data-theme', resolved);
    const cfg = THEME_CONFIG[resolved] || THEME_CONFIG.home;
    document.body.style.backgroundColor = cfg.bg;
    document.body.style.color = cfg.text;
  }, [location.pathname, userChoice]);

  // Set theme handler (either 'auto' or a theme ID)
  const setTheme = (choiceId) => {
    if (choiceId === 'auto' || THEME_CONFIG[choiceId]) {
      setUserChoice(choiceId);
      localStorage.setItem('vibe_user_theme_choice', choiceId);
    }
  };

  const isAuto = userChoice === 'auto';

  const value = useMemo(() => {
    const config = THEME_CONFIG[currentTheme] || THEME_CONFIG.home;
    return {
      currentTheme,
      themeConfig: config,
      allThemes: THEME_CONFIG,
      themeChoice: userChoice,
      isAuto,
      setTheme,
      resetToAuto: () => setTheme('auto')
    };
  }, [currentTheme, userChoice, isAuto]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

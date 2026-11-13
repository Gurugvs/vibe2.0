import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const THEME_CONFIG = {
  home: {
    id: 'home',
    name: 'Golden',
    bg: '#08090B',
    text: '#F5F3EF',
    accent: '#FFC900',
    surface: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.12)',
    tag: 'VIBE HOME'
  },
  movies: {
    id: 'movies',
    name: 'Cinematic',
    bg: '#0C0E1A',
    text: '#F5F3EF',
    surface: 'rgba(99, 102, 241, 0.06)',
    accent: '#6366F1',
    border: 'rgba(99, 102, 241, 0.20)',
    tag: 'CINEMATIC MOVIES'
  },
  anime: {
    id: 'anime',
    name: 'Crimson',
    bg: '#0A0A0F',
    text: '#EDECEB',
    accent: '#F43F5E',
    surface: 'rgba(244, 63, 94, 0.06)',
    border: 'rgba(244, 63, 94, 0.18)',
    tag: 'ANIME ZONE'
  },
  music: {
    id: 'music',
    name: 'Signal',
    bg: '#0E0B14',
    text: '#E0DEE4',
    accent: '#A855F7',
    surface: 'rgba(168, 85, 247, 0.08)',
    border: 'rgba(168, 85, 247, 0.20)',
    tag: 'SIGNAL MUSIC'
  },
  games: {
    id: 'games',
    name: 'Neon',
    bg: '#080F0A',
    text: '#F5F3EF',
    surface: 'rgba(34, 211, 238, 0.06)',
    accent: '#22D3EE',
    border: 'rgba(34, 211, 238, 0.20)',
    tag: 'NEON GAMING'
  },
  admin: {
    id: 'admin',
    name: 'Emerald',
    bg: '#000000',
    surface: '#6D8F63',
    accent: '#39FF88',
    text: '#F5F3EF',
    border: 'rgba(109, 143, 99, 0.35)',
    tag: 'ADMIN CONTROL'
  }
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const location = useLocation();
  const [currentTheme, setCurrentTheme] = useState('home');

  useEffect(() => {
    const path = location.pathname;
    let newTheme = 'home';

    if (path.startsWith('/admin')) {
      newTheme = 'admin';
    } else if (path.startsWith('/movies')) {
      newTheme = 'movies';
    } else if (path.startsWith('/anime')) {
      newTheme = 'anime';
    } else if (path.startsWith('/music')) {
      newTheme = 'music';
    } else if (path.startsWith('/games')) {
      newTheme = 'games';
    } else {
      newTheme = 'home';
    }

    setCurrentTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    document.body.style.backgroundColor = THEME_CONFIG[newTheme].bg;
    document.body.style.color = THEME_CONFIG[newTheme].text;
  }, [location.pathname]);

  return (
    <ThemeContext.Provider value={{ currentTheme, themeConfig: THEME_CONFIG[currentTheme], allThemes: THEME_CONFIG }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

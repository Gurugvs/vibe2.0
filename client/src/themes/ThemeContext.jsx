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
    bg: '#1B1E4A',
    text: '#F5F3EF',
    surface: '#AFAEA2',
    accent: '#D21319',
    border: 'rgba(175, 174, 162, 0.25)',
    tag: 'CINEMATIC MOVIES'
  },
  anime: {
    id: 'anime',
    name: 'Crimson',
    bg: '#080808',
    text: '#CDCBCA',
    accent: '#D41514',
    surface: 'rgba(205, 203, 202, 0.06)',
    border: 'rgba(205, 203, 202, 0.18)',
    tag: 'ANIME ZONE'
  },
  music: {
    id: 'music',
    name: 'Signal',
    bg: '#2A2A2A',
    text: '#C0C0C0',
    accent: '#E10600',
    surface: 'rgba(192, 192, 192, 0.08)',
    border: 'rgba(192, 192, 192, 0.2)',
    tag: 'SIGNAL MUSIC'
  },
  games: {
    id: 'games',
    name: 'Forest',
    bg: '#171717',
    text: '#F5F3EF',
    surface: '#06110C',
    accent: '#A31C1B',
    border: 'rgba(163, 28, 27, 0.3)',
    tag: 'FOREST GAMING'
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

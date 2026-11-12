import React from 'react';
import { useTheme } from '../../themes/ThemeContext';

const CategoryFilter = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  className = ''
}) => {
  const { currentTheme } = useTheme();

  return (
    <div className={`flex items-center gap-2 overflow-x-auto py-2 px-1 no-scrollbar scroll-smooth ${className}`}>
      <button
        onClick={() => onSelectCategory('All')}
        className={`
          px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200
          ${selectedCategory === 'All'
            ? 'liquid-glass-elevated text-white border-white/30 font-bold'
            : 'liquid-glass text-white/70 hover:text-white hover:bg-white/10'
          }
        `}
        style={selectedCategory === 'All' ? { borderColor: 'var(--theme-accent)', color: 'var(--theme-accent)' } : {}}
      >
        All
      </button>

      {categories.map((cat) => {
        const name = typeof cat === 'string' ? cat : cat.name;
        const isSelected = selectedCategory.toLowerCase() === name.toLowerCase();

        return (
          <button
            key={name}
            onClick={() => onSelectCategory(name)}
            className={`
              px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200
              ${isSelected
                ? 'liquid-glass-elevated text-white font-bold'
                : 'liquid-glass text-white/70 hover:text-white hover:bg-white/10'
              }
            `}
            style={isSelected ? { borderColor: 'var(--theme-accent)', color: 'var(--theme-accent)' } : {}}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;

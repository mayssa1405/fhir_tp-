import React, { useState, useEffect } from 'react';
import { Sun, Moon, Monitor, Palette } from 'lucide-react';

const ThemeToggle = ({ 
  showLabels = false,
  size = 'medium',
  position = 'top-right',
  onThemeChange 
}) => {
  const [theme, setTheme] = useState(() => {
    // Vérifier le thème sauvegardé dans localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    
    // Vérifier la préférence système
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    
    return 'light';
  });

  const [showMenu, setShowMenu] = useState(false);

  const sizeClasses = {
    small: {
      button: 'p-2',
      icon: 'w-4 h-4'
    },
    medium: {
      button: 'p-3',
      icon: 'w-5 h-5'
    },
    large: {
      button: 'p-4',
      icon: 'w-6 h-6'
    }
  };

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'center': 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
  };

  const currentSize = sizeClasses[size] || sizeClasses.medium;

  useEffect(() => {
    // Appliquer le thème au document
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      // Système - on laisse les classes par défaut
      root.classList.remove('dark', 'light');
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem('theme', theme);
    
    // Notifier le changement
    if (onThemeChange) {
      onThemeChange(theme);
    }
  }, [theme]);

  // Écouter les changements de préférence système
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e) => {
      if (theme === 'system') {
        const root = document.documentElement;
        if (e.matches) {
          root.classList.add('dark');
          root.classList.remove('light');
        } else {
          root.classList.add('light');
          root.classList.remove('dark');
        }
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const themes = [
    { id: 'light', label: 'Clair', icon: Sun, color: 'text-yellow-500' },
    { id: 'dark', label: 'Sombre', icon: Moon, color: 'text-indigo-400' },
    { id: 'system', label: 'Système', icon: Monitor, color: 'text-gray-500' }
  ];

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    setShowMenu(false);
  };

  const getCurrentThemeIcon = () => {
    const currentTheme = themes.find(t => t.id === theme);
    return currentTheme ? currentTheme.icon : Sun;
  };

  const CurrentIcon = getCurrentThemeIcon();

  return (
    <div className={`fixed z-50 ${positionClasses[position]}`}>
      {/* Bouton principal */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className={`${currentSize.button} bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center border border-gray-200 dark:border-gray-700`}
        aria-label="Changer le thème"
      >
        <CurrentIcon className={`${currentSize.icon} text-gray-700 dark:text-gray-300`} />
        {showLabels && (
          <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:inline">
            Thème
          </span>
        )}
      </button>

      {/* Menu déroulant */}
      {showMenu && (
        <>
          {/* Overlay pour fermer le menu */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          
          {/* Menu */}
          <div className="absolute top-full mt-2 right-0 z-50 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <Palette size={16} className="text-gray-500 dark:text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Thème de l'interface
                </span>
              </div>
            </div>
            
            <div className="p-2">
              {themes.map((themeOption) => {
                const Icon = themeOption.icon;
                const isActive = theme === themeOption.id;
                
                return (
                  <button
                    key={themeOption.id}
                    onClick={() => handleThemeChange(themeOption.id)}
                    className={`w-full flex items-center px-3 py-3 rounded-lg mb-1 transition-all ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${themeOption.color} mr-3`} />
                    <span className="font-medium">{themeOption.label}</span>
                    
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
            
            {/* Indicateur visuel */}
            <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">Prévisualisation :</span>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                  <div className="w-3 h-3 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Animation de transition */}
      <div className={`absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 to-indigo-500 opacity-0 transition-opacity duration-500 ${
        theme === 'dark' ? 'opacity-0' : 'opacity-10'
      }`}></div>
    </div>
  );
};

// Variante simplifiée pour les entêtes
export const SimpleThemeToggle = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      aria-label={`Basculer en mode ${theme === 'light' ? 'sombre' : 'clair'}`}
    >
      {theme === 'light' ? (
        <Moon size={20} className="text-gray-700" />
      ) : (
        <Sun size={20} className="text-yellow-400" />
      )}
    </button>
  );
};

// Variante avec sélecteur
export const ThemeSelector = ({ className = '' }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

  const handleChange = (e) => {
    const newTheme = e.target.value;
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    
    const root = document.documentElement;
    if (newTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else if (newTheme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      // Système
      root.classList.remove('dark', 'light');
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.add('light');
      }
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Sun size={16} className="text-gray-500" />
      <select
        value={theme}
        onChange={handleChange}
        className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="system">Système</option>
        <option value="light">Clair</option>
        <option value="dark">Sombre</option>
      </select>
      <Moon size={16} className="text-gray-500" />
    </div>
  );
};

// Hook personnalisé pour utiliser le thème
export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved || 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    
    const applyTheme = (newTheme) => {
      if (newTheme === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else if (newTheme === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
      } else {
        // Système
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          root.classList.add('dark');
          root.classList.remove('light');
        } else {
          root.classList.add('light');
          root.classList.remove('dark');
        }
      }
    };

    applyTheme(theme);
    localStorage.setItem('theme', theme);

    // Écouter les changements système
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e) => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, [theme]);

  return {
    theme,
    setTheme,
    isDark: document.documentElement.classList.contains('dark'),
    isLight: document.documentElement.classList.contains('light')
  };
};

export default ThemeToggle;
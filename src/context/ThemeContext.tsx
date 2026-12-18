import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Theme = 'dark' | 'light' | 'system';
export type AccentColor = 'gold' | 'emerald' | 'violet' | 'rose' | 'cyan';

export interface ThemeConfig {
  theme: Theme;
  accent: AccentColor;
  density: 'comfortable' | 'compact' | 'spacious';
  reducedMotion: boolean;
}

const defaultConfig: ThemeConfig = {
  theme: 'system',
  accent: 'gold',
  density: 'comfortable',
  reducedMotion: false,
};

const ThemeContext = createContext<{
  config: ThemeConfig;
  setTheme: (theme: Theme) => void;
  setAccent: (accent: AccentColor) => void;
  setDensity: (density: ThemeConfig['density']) => void;
  setReducedMotion: (reduced: boolean) => void;
  toggleTheme: () => void;
} | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ThemeConfig>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('noir-theme-config');
      if (saved) {
        try {
          return { ...defaultConfig, ...JSON.parse(saved) };
        } catch {
          return defaultConfig;
        }
      }
    }
    return defaultConfig;
  });

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    root.removeAttribute('data-theme');

    if (config.theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', config.theme);
    }

    // Apply accent color
    root.removeAttribute('data-accent');
    root.setAttribute('data-accent', config.accent);

    // Apply density
    root.removeAttribute('data-density');
    root.setAttribute('data-density', config.density);

    // Apply reduced motion
    if (config.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // Persist
    localStorage.setItem('noir-theme-config', JSON.stringify(config));
  }, [config]);

  // Listen for system theme changes
  useEffect(() => {
    if (config.theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const newTheme = e.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [config.theme]);

  const setTheme = (theme: Theme) => {
    setConfig(prev => ({ ...prev, theme }));
  };

  const setAccent = (accent: AccentColor) => {
    setConfig(prev => ({ ...prev, accent }));
  };

  const setDensity = (density: ThemeConfig['density']) => {
    setConfig(prev => ({ ...prev, density }));
  };

  const setReducedMotion = (reducedMotion: boolean) => {
    setConfig(prev => ({ ...prev, reducedMotion }));
  };

  const toggleTheme = () => {
    setConfig(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : prev.theme === 'light' ? 'system' : 'dark',
    }));
  };

  return (
    <ThemeContext.Provider
      value={{
        config,
        setTheme,
        setAccent,
        setDensity,
        setReducedMotion,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeContext;
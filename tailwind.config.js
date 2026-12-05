/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        barber: {
          '950': '#0a0a0a',
          '900': '#1a1a1a',
          '800': '#2a2a2a',
          '700': '#3a3a3a',
          '600': '#4a4a4a',
          '500': '#5a5a5a',
          '400': '#6a6a6a',
          '300': '#7a7a7a',
          '200': '#8a8a8a',
          '100': '#9a9a9a',
          '50': '#aaaaaa',
        },
        accent: {
          '50': '#fffbeb',
          '100': '#fef3c7',
          '200': '#fde68a',
          '300': '#fcd34d',
          '400': '#f59e0b',
          '500': '#d97706',
          '600': '#b45309',
          '700': '#92400e',
          '800': '#7c3a0f',
          '900': '#66300c',
          '950': '#4c220e',
        },
        white: '#ffffff',
      },
      fontSize: {
        'fluid-xs': 'clamp(0.75rem, 0.65rem + 0.5vw, 0.9rem)',
        'fluid-sm': 'clamp(0.875rem, 0.75rem + 0.625vw, 1.125rem)',
        'fluid-base': 'clamp(1rem, 0.85rem + 0.75vw, 1.375rem)',
        'fluid-lg': 'clamp(1.125rem, 1rem + 0.875vw, 1.75rem)',
        'fluid-xl': 'clamp(1.25rem, 1.15rem + 1vw, 2.25rem)',
        'fluid-2xl': 'clamp(1.5rem, 1.3rem + 1.25vw, 2.875rem)',
        'fluid-3xl': 'clamp(1.875rem, 1.6rem + 1.5vw, 3.75rem)',
        'fluid-4xl': 'clamp(2.25rem, 1.9rem + 1.75vw, 4.875rem)',
        'fluid-5xl': 'clamp(3rem, 2.4rem + 2vw, 6.25rem)',
        'fluid-6xl': 'clamp(3.75rem, 2.9rem + 2.5vw, 7.875rem)',
        'fluid-7xl': 'clamp(4.5rem, 3.4rem + 3vw, 9.875rem)',
        'fluid-8xl': 'clamp(6rem, 4.4rem + 3.5vw, 12.625rem)',
        'fluid-9xl': 'clamp(7.5rem, 5.4rem + 4vw, 16rem)',
      },
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'shimmer': 'shimmer 2s infinite',
        'noise-overlay': 'noise-overlay 10s infinite',
        'gradient-border': 'gradient-border 5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)', opacity: '0.5' },
          '50%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0.5' },
        },
        'noise-overlay': {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        },
        'gradient-border': {
          '0%': { 'background-position': '0% 0%' },
          '100%': { 'background-position': '100% 0%' },
        },
      },
      backdropFilter: {
        'heavy': 'blur(20px) saturate(180%)',
        'medium': 'blur(16px) saturate(160%)',
        'light': 'blur(12px) saturate(140%)',
      },
      borderRadius: {
        'xl': '1.5rem',
        '2xl': '2rem',
        '3xl': '2.5rem',
        '4xl': '3rem',
        '5xl': '4rem',
        '6xl': '5rem',
      },
      boxShadow: {
        'glass-heavy': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-medium': '0 4px 16px 0 rgba(0, 0, 0, 0.3)',
        'glass-light': '0 2px 8px 0 rgba(0, 0, 0, 0.25)',
      },
      backgroundImage: {
        'noise-pattern': "url('/assets/noise.png')",
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    function({ matchUtilities, theme }) {
      matchUtilities(
        {
          'backdrop-filter': (value) => ({
            'backdrop-filter': value,
          }),
        },
        { values: theme('backdropFilter') }
      )
    },
    function({ addUtilities, theme }) {
      const newUtilities = {
        '.border-gradient-animated': {
          backgroundClip: 'padding-box',
          border: '4px solid transparent',
          position: 'relative',
          '@apply bg-clip-padding': {},
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '-4px',
            left: '-4px',
            bottom: '-4px',
            right: '-4px',
            zIndex: '-1',
            background: 'linear-gradient(90deg, hsl(39, 89%, 59%) 0%, hsl(27, 83%, 35%) 50%, hsl(18, 77%, 16%) 100%)',
            backgroundSize: '200% 100%',
            animation: 'gradient-border 5s infinite linear',
            borderRadius: 'calc(theme("borderRadius.xl") - 4px)',
          },
        },
      };
      addUtilities(newUtilities);
    },
  ],
};
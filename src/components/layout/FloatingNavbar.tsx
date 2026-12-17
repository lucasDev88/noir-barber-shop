'use client';

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icons } from '../ui/Icons';
import { Button } from '../ui/primitives/Button';
import { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  tablerIcon?: string;
}

const navItems: NavItem[] = [
  { path: '/', icon: 'home', label: 'Início', tablerIcon: 'home' },
  { path: '/services', icon: 'scissors', label: 'Serviços', tablerIcon: 'scissors' },
  { path: '/booking', icon: 'calendar-plus', label: 'Agendar', tablerIcon: 'calendar-event' },
  { path: '/profile', icon: 'user', label: 'Perfil', tablerIcon: 'user-circle' },
];

const FloatingNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { config, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const progress = Math.min(
        window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100,
        100
      );
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Floating Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-7xl px-4 transition-all duration-500 ease-out ${
          isScrolled ? 'top-2' : 'top-4'
        }`}
        style={{ willChange: 'transform, opacity, background-color, box-shadow' }}
      >
        <motion.div
          layoutId="navbar"
          className={`
            flex items-center justify-between gap-4
            rounded-3xl
            backdrop-blur-2xl
            border
            transition-all duration-500 ease-out
            glass-medium
            ${isScrolled ? 'shadow-elevation-3' : 'shadow-elevation-2'}
          `}
          style={{ willChange: 'background-color, box-shadow, border-color' }}
        >
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 px-5 py-3 text-accent-400 font-bold text-xl md:text-2xl
              hover:text-accent-300 transition-colors duration-300
              rounded-2xl
              hover-lift
            "
            aria-label="NOIR BARBER SHOP - Home"
          >
            <Icons name="crown" className="w-7 h-7" animated="pulse" />
            <span className="hidden sm:block tracking-tight">NOIR</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 px-2 py-1.5">
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              const isHovered = hoveredIndex === index;

              return (
                <AnimatePresence key={item.path} mode="wait">
                  <motion.button
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={() => handleNavClick(item.path)}
                    className={`
                      relative flex items-center gap-3
                      rounded-2xl
                      px-4 py-2.5
                      text-gray-300
                      font-medium text-fluid-sm
                      transition-all duration-500 cubic-bezier(0.25, 0.46, 0.45, 0.94)
                      overflow-hidden
                      group
                      ${isActive ? 'text-accent-400' : ''}
                      ${isHovered || isActive ? 'px-6' : 'px-4'}
                    `}
                    style={{
                      willChange: 'padding, background-color, color',
                      cursor: 'pointer',
                    }}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Active/Hover Background */}
                    <motion.div
                      layoutId={`nav-bg-${item.path}`}
                      className={`
                        absolute inset-0 rounded-2xl
                        bg-gradient-to-r from-accent-400/10 to-accent-500/5
                        transition-all duration-500 cubic-bezier(0.25, 0.46, 0.45, 0.94)
                        ${isActive ? 'opacity-100' : 'opacity-0'}
                        ${isHovered ? 'opacity-100' : ''}
                      `}
                      style={{ willChange: 'opacity, background' }}
                    >
                      {/* Shimmer effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        style={{ willChange: 'transform' }}
                      />
                    </motion.div>

                    {/* Icon */}
                    <motion.span
                      className="flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300"
                      style={{ willChange: 'background-color, color' }}
                    >
                      <Icons
                        name={item.tablerIcon || item.icon}
                        className={`
                          w-5 h-5
                          transition-all duration-300
                          ${isActive ? 'text-accent-400' : 'text-gray-300 group-hover:text-accent-400'}
                        `}
                        style={{ willChange: 'color' }}
                        animated={isActive ? 'pulse' : undefined}
                      />
                    </motion.span>

                    {/* Label - expands on hover */}
                    <AnimatePresence mode="popLayout">
                      {(isHovered || isActive) && (
                        <motion.span
                          initial={{ opacity: 0, x: -10, width: 0 }}
                          animate={{ opacity: 1, x: 0, width: 'auto' }}
                          exit={{ opacity: 0, x: -10, width: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                          className="whitespace-nowrap text-fluid-sm font-medium"
                          style={{ willChange: 'opacity, transform, width' }}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Active indicator line */}
                    <motion.div
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-accent-400 rounded-full"
                      animate={{ width: isActive ? '80%' : 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      style={{ willChange: 'width' }}
                    />
                  </motion.button>
                </AnimatePresence>
              );
            })}
          </div>

          {/* CTA Button - Desktop */}
          <div className="hidden lg:block">
            <Button
              variant="gradient"
              size="md"
              className="rounded-2xl font-semibold text-fluid-sm
                group relative overflow-hidden right-4"
              onClick={() => handleNavClick('/booking')}
              leftIcon={<Icons name="rocket" className="w-4 h-4" animated="bounce" />}
            >
              <span>Agendar</span>
            </Button>
          </div>

          {/* Theme Toggle */}
          <motion.button
            className="lg:hidden p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
            onClick={toggleTheme}
            aria-label={`Alternar para tema ${config.theme === 'dark' ? 'claro' : config.theme === 'light' ? 'sistema' : 'escuro'}`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Icons name={config.theme === 'dark' ? 'sun' : config.theme === 'light' ? 'contrast' : 'moon'} className="w-5 h-5" />
          </motion.button>

          {/* Mobile Menu Button */}
          <motion.button
            className="lg:hidden p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={isMobileMenuOpen}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Icons name={isMobileMenuOpen ? 'x' : 'menu'} className="w-6 h-6" animated={isMobileMenuOpen ? 'spin' : undefined} />
          </motion.button>
        </motion.div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-barber-950/95 backdrop-blur-xl"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-barber-900 border-l border-white/10 p-8 flex flex-col glass-heavy"
            >
              <div className="flex items-center justify-between mb-12">
                <Link to="/" className="flex items-center gap-2 text-accent-400 font-bold text-2xl" onClick={() => setIsMobileMenuOpen(false)}>
                  <Icons name="crown" className="w-8 h-8" animated="pulse" />
                  <span>NOIR</span>
                </Link>
                <motion.button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                  aria-label="Fechar menu"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icons name="x" className="w-6 h-6" />
                </motion.button>
              </div>

              <nav className="flex-1 flex flex-col gap-3">
                {navItems.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.button
                      key={item.path}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30 }}
                      transition={{ delay: index * 0.05, type: 'spring', stiffness: 300, damping: 30 }}
                      onClick={() => handleNavClick(item.path)}
                      className={`
                        flex items-center gap-4 px-4 py-4 rounded-2xl
                        text-left font-medium text-fluid-base
                        transition-all duration-300
                        ${isActive
                          ? 'bg-accent-400/10 text-accent-400 border border-accent-400/20'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white hover:border-white/10 border border-transparent'
                        }
                      `}
                      style={{ willChange: 'background-color, color, border-color' }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Icons
                        name={item.tablerIcon || item.icon}
                        className={`
                          w-6 h-6 flex-shrink-0
                          ${isActive ? 'text-accent-400' : 'text-gray-400'}
                        `}
                        animated={isActive ? 'pulse' : undefined}
                      />
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="mobile-active"
                          className="ml-auto w-2 h-2 rounded-full bg-accent-400"
                        />
                      )}
                    </motion.button>
                  );
                })}

                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navItems.length * 0.05 + 0.1, type: 'spring', stiffness: 300, damping: 30 }}
                  onClick={() => handleNavClick('/booking')}
                  className="mt-4 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl
                    bg-gradient-to-r from-accent-400 to-accent-500
                    text-barber-950 font-bold text-fluid-base
                    hover:from-accent-300 hover:to-accent-400 hover:scale-[1.02] hover:shadow-[0_8px_24px_rgba(245,158,11,0.4)]
                    active:scale-[0.98]
                    transition-all duration-300
                  "
                  style={{ willChange: 'transform, box-shadow' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icons name="rocket" className="w-5 h-5" />
                  <span>Agendar Agora</span>
                </motion.button>
              </nav>

              {/* Theme Toggle in Mobile Menu */}
              <div className="border-t border-white/10 pt-4 mb-4">
                <motion.button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icons name={config.theme === 'dark' ? 'sun' : config.theme === 'light' ? 'contrast' : 'moon'} className="w-5 h-5" />
                  <span>Tema: {config.theme === 'dark' ? 'Escuro' : config.theme === 'light' ? 'Claro' : 'Sistema'}</span>
                </motion.button>
              </div>

              {/* Social Links */}
              <div className="pt-8 border-t border-white/10">
                <div className="flex items-center justify-center gap-4">
                  {['instagram', 'twitter', 'github', 'linkedin'].map((social) => (
                    <motion.a
                      key={social}
                      href={`https://${social}.com`}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 30 }}
                      className="p-3 rounded-xl text-gray-400 hover:text-accent-400 hover:bg-accent-400/10 transition-all duration-300"
                      whileHover={{ scale: 1.15, rotate: 3 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icons name={social} className="w-5 h-5" />
                    </motion.a>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll Progress Bar - Fixed: now uses state updated in useEffect */}
      <motion.div
        className="fixed top-0 left-0 h-0.5 z-50 bg-gradient-to-r from-accent-400 to-accent-500"
        style={{ width: `${scrollProgress}%` }}
        animate={{ width: `${scrollProgress}%` }}
        transition={{ duration: 0.1, ease: 'linear' }}
      />
    </>
  );
};

export default FloatingNavbar;
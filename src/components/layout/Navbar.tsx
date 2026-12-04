'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { navItems, BARBERSHOP_NAME } from '../../data/barbershop';
import { Button } from '../ui';
import { Icons } from '../ui/Icons';

interface NavbarProps {
  activeSection?: string;
  onSectionChange?: (sectionId: string) => void;
}

const menuItemVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
  }),
  exit: { opacity: 0, x: 30, transition: { duration: 0.2 } },
};

export function Navbar({ activeSection, onSectionChange }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileNavItems, setMobileNavItems] = useState<typeof navItems>([]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      setMobileNavItems(navItems);
    } else {
      setMobileNavItems([]);
    }
  }, [isMobileMenuOpen]);

  const scrollToSection = (href: string) => {
    const sectionId = href.replace('#', '');
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      onSectionChange?.(sectionId);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <motion.header
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-400',
        isScrolled
          ? 'bg-barber-950/80 backdrop-blur-xl border-b border-white/10 shadow-glass'
          : 'bg-transparent'
      )}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <nav className="container-custom" aria-label="Navegação principal">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <motion.a
            href="#home"
            className="flex items-center gap-3 text-barber-100 hover:text-accent-400 transition-colors duration-300 focus-visible-ring rounded-lg px-2 py-1"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#home');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            aria-label={`${BARBERSHOP_NAME} - Início`}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                <Icons.scissorsIcon className="w-6 h-6 text-barber-950" />
              </div>
              <motion.div
                className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-accent-400 border-2 border-barber-950"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 260, damping: 20 }}
              />
            </div>
            <span className="font-display font-bold text-fluid-xl lg:text-2xl tracking-tight hidden sm:block">
              NOIR
            </span>
          </motion.a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            <motion.div
              className="flex items-center gap-1"
              variants={menuItemVariants}
              initial="hidden"
              animate="visible"
            >
              {navItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'relative px-3 py-2 text-fluid-sm font-medium transition-all duration-300 rounded-lg',
                    activeSection === item.href.replace('#', '')
                      ? 'text-accent-400'
                      : 'text-barber-300 hover:text-white'
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  custom={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {item.label}
                  {activeSection === item.href.replace('#', '') && (
                    <motion.div
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent-400"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    />
                  )}
                </motion.a>
              ))}
            </motion.div>

            {/* CTA Button */}
            <motion.div variants={menuItemVariants} custom={navItems.length}>
              <Button
                variant="primary"
                size="md"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#contact');
                }}
                rightIcon={<Icons.arrowRight />}
              >
                Agendar Horário
              </Button>
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg text-barber-300 hover:text-white hover:bg-white/10 transition-colors focus-visible-ring"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            <AnimatePresence mode="wait">
              {isMobileMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Icons.x className="w-6 h-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Icons.menu className="w-6 h-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-menu"
              className="lg:hidden overflow-hidden bg-barber-950/95 backdrop-blur-xl border-t border-white/10"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
              <div className="container-custom py-6 space-y-4">
                <motion.div
                  className="flex flex-col gap-2"
                  variants={menuItemVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {mobileNavItems.map((item, index) => (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      className={clsx(
                        'px-4 py-3 text-fluid-base font-medium rounded-xl transition-all duration-300 text-left',
                        activeSection === item.href.replace('#', '')
                          ? 'bg-accent-500/10 text-accent-400 border border-accent-500/20'
                          : 'text-barber-300 hover:text-white hover:bg-white/5'
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.href);
                      }}
                      custom={index}
                      whileTap={{ scale: 0.98 }}
                    >
                      {item.label}
                    </motion.a>
                  ))}
                </motion.div>

                <motion.div
                  className="pt-4 border-t border-white/10"
                  variants={menuItemVariants}
                  initial="hidden"
                  animate="visible"
                  custom={mobileNavItems.length}
                >
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('#contact');
                    }}
                    rightIcon={<Icons.arrowRight />}
                  >
                    Agendar Horário
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
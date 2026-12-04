'use client';

import { motion } from 'framer-motion';
import { BARBERSHOP_NAME, BARBERSHOP_TAGLINE, contactInfo, navItems } from '../../data/barbershop';
import { Icons } from '../ui/Icons';

const footerLinkVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, duration: 0.4, ease: 'easeOut' as const },
  }),
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-barber-950 border-t border-white/10">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-hero-pattern opacity-50" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-barber-950 via-transparent to-transparent" aria-hidden="true" />

      <div className="container-custom relative py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <a href="#home" className="flex items-center gap-3 mb-6" aria-label={`${BARBERSHOP_NAME} - Início`}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                <Icons.scissorsIcon className="w-7 h-7 text-barber-950" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-barber-100">
                NOIR
              </span>
            </a>
            <p className="text-barber-400 text-fluid-base leading-relaxed mb-6 max-w-xs">
              {BARBERSHOP_TAGLINE}. Mais que uma barbearia, uma experiência de grooming masculino elevada ao seu mais alto padrão.
            </p>
            <div className="flex items-center gap-4">
              <a
                href={contactInfo.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-barber-400 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300 focus-visible-ring"
                aria-label="Instagram"
              >
                <Icons.instagram className="w-5 h-5" />
              </a>
              <a
                href={contactInfo.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-barber-400 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300 focus-visible-ring"
                aria-label="Facebook"
              >
                <Icons.facebook className="w-5 h-5" />
              </a>
              <a
                href={contactInfo.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-barber-400 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300 focus-visible-ring"
                aria-label="TikTok"
              >
                <Icons.tiktok className="w-5 h-5" />
              </a>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          >
            <h4 className="font-display font-semibold text-fluid-lg text-barber-100 mb-6">Links Rápidos</h4>
            <nav aria-label="Links rápidos">
              <ul className="space-y-3" role="list">
                {navItems.slice(0, -1).map((item, index) => (
                  <motion.li key={item.href} variants={footerLinkVariants} custom={index}>
                    <a
                      href={item.href}
                      className="text-barber-400 hover:text-accent-400 transition-colors duration-300 text-fluid-sm relative group inline-flex items-center gap-2"
                    >
                      {item.label}
                      <Icons.chevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" aria-hidden="true" />
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          >
            <h4 className="font-display font-semibold text-fluid-lg text-barber-100 mb-6">Contato</h4>
            <address className="not-italic space-y-4 text-fluid-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-500/10 flex items-center justify-center flex-shrink-0 text-accent-400">
                  <Icons.mapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-barber-300">{contactInfo.address.street}</p>
                  <p className="text-barber-500">{contactInfo.address.neighborhood}, {contactInfo.address.city} - {contactInfo.address.state}</p>
                  <p className="text-barber-500">{contactInfo.address.zip}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-500/10 flex items-center justify-center flex-shrink-0 text-accent-400">
                  <Icons.phone className="w-4 h-4" />
                </div>
                <a
                  href={`tel:${contactInfo.phone.replace(/\D/g, '')}`}
                  className="text-barber-300 hover:text-accent-400 transition-colors duration-300"
                >
                  {contactInfo.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-500/10 flex items-center justify-center flex-shrink-0 text-accent-400">
                  <Icons.mail className="w-4 h-4" />
                </div>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="text-barber-300 hover:text-accent-400 transition-colors duration-300"
                >
                  {contactInfo.email}
                </a>
              </div>
            </address>
          </motion.div>

          {/* Hours & WhatsApp */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
          >
            <h4 className="font-display font-semibold text-fluid-lg text-barber-100 mb-6">Horário de Funcionamento</h4>
            <dl className="space-y-3 text-fluid-sm mb-6">
              <div className="flex justify-between">
                <dt className="text-barber-400">Segunda a Sexta</dt>
                <dd className="text-barber-200 font-medium">{contactInfo.hours.weekdays}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-barber-400">Sábado</dt>
                <dd className="text-barber-200 font-medium">{contactInfo.hours.saturday}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-barber-400">Domingo</dt>
                <dd className="text-barber-500 font-medium">{contactInfo.hours.sunday}</dd>
              </div>
            </dl>
            <a
              href={`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent('Olá! Gostaria de agendar um horário na Noir Barbershop. Podem me ajudar?')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl font-semibold text-fluid-sm hover:bg-green-500/20 hover:border-green-500/50 transition-all duration-300 focus-visible-ring"
            >
              <Icons.messageSquare className="w-5 h-5" />
              Agendar via WhatsApp
            </a>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          className="mt-12 pt-8 border-t border-white/10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: 'easeOut' }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-barber-500 text-fluid-sm">
              © {currentYear} {BARBERSHOP_NAME}. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-6 text-fluid-xs text-barber-500">
              <a href="#privacy" className="hover:text-accent-400 transition-colors">Política de Privacidade</a>
              <span aria-hidden="true">·</span>
              <a href="#terms" className="hover:text-accent-400 transition-colors">Termos de Uso</a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
'use client';

import { motion } from 'framer-motion';
import { BARBERSHOP_DESCRIPTION } from '../../data/barbershop';
import { Button } from '../ui';
import { Icons } from '../ui/Icons';

export function Hero() {
  const scrollToSection = (href: string) => {
    const sectionId = href.replace('#', '');
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: 'easeOut' as const },
    },
  };

  const floatVariants = {
    animate: {
      y: [0, -20, 0],
      transition: { duration: 6, ease: 'easeInOut' as const, repeat: Infinity },
    },
  };

  const glowVariants = {
    animate: {
      opacity: [0.3, 0.6, 0.3],
      scale: [1, 1.1, 1],
      transition: { duration: 4, ease: 'easeInOut' as const, repeat: Infinity },
    },
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 lg:pt-20"
      aria-labelledby="hero-title"
    >
      {/* Background Elements */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-barber-950 via-barber-900 to-barber-950" />
        {/* Radial glow */}
        <motion.div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-accent-500/10 via-transparent to-transparent blur-3xl"
          variants={glowVariants}
          animate="animate"
        />
        {/* Noise texture */}
        <div className="absolute inset-0 bg-noise opacity-30" />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      {/* Floating decorative elements */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute top-20 left-10 w-2 h-2 rounded-full bg-accent-400/30 blur-xl"
          variants={floatVariants}
          animate="animate"
          style={{ transitionDelay: '0s' }}
        />
        <motion.div
          className="absolute top-40 right-20 w-1 h-1 rounded-full bg-accent-300/40 blur-lg"
          variants={floatVariants}
          animate="animate"
          style={{ transitionDelay: '1s' }}
        />
        <motion.div
          className="absolute bottom-40 left-20 w-1.5 h-1.5 rounded-full bg-accent-400/20 blur-xl"
          variants={floatVariants}
          animate="animate"
          style={{ transitionDelay: '2s' }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-1 h-1 rounded-full bg-accent-300/30 blur-lg"
          variants={floatVariants}
          animate="animate"
          style={{ transitionDelay: '3s' }}
        />
      </div>

      <div className="container-custom relative z-10 py-20 lg:py-28">
        <motion.div
          className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Content Side */}
          <motion.div variants={itemVariants} className="text-center lg:text-left">
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-500/10 border border-accent-500/20 text-accent-400 text-fluid-sm font-medium mb-6"
              style={{ transitionDelay: '0.1s' }}
            >
              <Icons.award className="w-4 h-4" />
              <span>Barbearia Premium • Est. 2010</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              id="hero-title"
              className="heading-display text-fluid-4xl lg:fluid-5xl font-bold tracking-tighter text-barber-100 leading-[1.1] mb-6"
              style={{ transitionDelay: '0.2s' }}
            >
              Onde a{' '}
              <span className="text-gradient-accent">tradição</span>{' '}
              encontra a{' '}
              <span className="text-gradient">precisão moderna</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              className="text-fluid-lg lg:fluid-xl text-barber-300 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10"
              style={{ transitionDelay: '0.3s' }}
            >
              {BARBERSHOP_DESCRIPTION} Cada corte é uma obra de arte, cada detalhe importa.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              style={{ transitionDelay: '0.4s' }}
            >
              <Button
                size="xl"
                variant="primary"
                rightIcon={<Icons.arrowRight />}
                onClick={() => scrollToSection('#contact')}
              >
                Agendar Meu Corte
              </Button>
              <Button
                size="xl"
                variant="secondary"
                rightIcon={<Icons.sparkles />}
                onClick={() => scrollToSection('#services')}
              >
                Conhecer Serviços
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="flex flex-wrap items-center justify-center lg:justify-start gap-8 lg:gap-12 mt-16 pt-8 border-t border-white/10"
              style={{ transitionDelay: '0.5s' }}
            >
              <div className="flex flex-col items-center gap-1">
                <span className="font-display font-bold text-fluid-3xl lg:fluid-4xl text-accent-400">15+</span>
                <span className="text-fluid-sm text-barber-400">Anos de Experiência</span>
              </div>
              <div className="w-px h-10 bg-gradient-to-b from-transparent via-white/20 to-transparent hidden sm:block" />
              <div className="flex flex-col items-center gap-1">
                <span className="font-display font-bold text-fluid-3xl lg:fluid-4xl text-accent-400">12k+</span>
                <span className="text-fluid-sm text-barber-400">Clientes Satisfeitos</span>
              </div>
              <div className="w-px h-10 bg-gradient-to-b from-transparent via-white/20 to-transparent hidden sm:block" />
              <div className="flex flex-col items-center gap-1">
                <span className="font-display font-bold text-fluid-3xl lg:fluid-4xl text-accent-400">4.9</span>
                <span className="text-fluid-sm text-barber-400">Avaliação Google</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual Side */}
          <motion.div variants={itemVariants} className="relative">
            <div className="relative aspect-[4/5] max-w-lg mx-auto">
              {/* Main Image */}
              <motion.div
                className="absolute inset-0 rounded-3xl overflow-hidden"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.5 }}
              >
                <img
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=1000&fit=crop&crop=face"
                  alt="Barbeiro executando corte degradê preciso em cliente"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-barber-950/80 via-transparent to-transparent" />
                {/* Accent border */}
                <div className="absolute inset-0 border-2 border-accent-400/20 rounded-3xl" />
              </motion.div>

              {/* Floating badge */}
              <motion.div
                className="absolute -bottom-6 -left-6 lg:-bottom-8 lg:-left-8"
                variants={floatVariants}
                animate="animate"
              >
                <div className="glass p-4 lg:p-6 rounded-2xl border-accent-500/30 min-w-[200px]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                      <Icons.scissorsIcon className="w-6 h-6 text-barber-950" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-fluid-lg text-barber-100">Corte Premium</p>
                      <p className="text-fluid-sm text-barber-400">A partir de R$ 65</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Experience badge */}
              <motion.div
                className="absolute top-6 right-6"
                variants={floatVariants}
                animate="animate"
                style={{ transitionDelay: '1.5s' }}
              >
                <div className="glass px-4 py-3 rounded-xl border-accent-500/20">
                  <div className="flex items-center gap-2 text-accent-400">
                    <Icons.star className="w-5 h-5 fill-current" />
                    <span className="font-display font-bold text-fluid-xl">4.9</span>
                    <span className="text-fluid-sm text-barber-300">(2.8k avaliações)</span>
                  </div>
                </div>
              </motion.div>

              {/* Decorative corner accents */}
              <div className="absolute -top-4 -left-4 w-24 h-24 border-t-2 border-l-2 border-accent-400/30 rounded-tl-3xl" aria-hidden="true" />
              <div className="absolute -bottom-4 -right-4 w-24 h-24 border-b-2 border-r-2 border-accent-400/30 rounded-br-3xl" aria-hidden="true" />
            </div>

            {/* Scroll indicator */}
            <motion.div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-barber-500 text-fluid-xs"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' as const }}
            >
              <span className="uppercase tracking-widest">Role para explorar</span>
              <Icons.chevronDown className="w-5 h-5 animate-bounce" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
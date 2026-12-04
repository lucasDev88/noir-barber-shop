'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { galleryItems } from '../../data/barbershop';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icons } from '../ui/Icons';
import { clsx } from 'clsx';

const categories = ['Todos', 'Fade', 'Barba', 'Clássico', 'Moderno', 'Ambiente', 'Detalhes', 'Ferramentas', 'Infantil'];

export function Gallery() {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [lightboxItem, setLightboxItem] = useState<typeof galleryItems[0] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filteredItems = activeCategory === 'Todos'
    ? galleryItems
    : galleryItems.filter(item => item.category === activeCategory);

  const openLightbox = (item: typeof galleryItems[0], index: number) => {
    setLightboxItem(item);
    setLightboxIndex(index);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxItem(null);
    document.body.style.overflow = '';
  };

  const navigateLightbox = (direction: number) => {
    const newIndex = (lightboxIndex + direction + filteredItems.length) % filteredItems.length;
    setLightboxItem(filteredItems[newIndex]);
    setLightboxIndex(newIndex);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: 'easeOut' as const },
    },
  };

  const categoryVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
    }),
  };

  return (
    <section
      id="gallery"
      className="section relative bg-barber-950"
      aria-labelledby="gallery-title"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-500/2 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-noise opacity-20" aria-hidden="true" />

      <div className="container-custom relative">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' as const }}
        >
          <Badge variant="outline" size="lg" className="mb-4">
            <Icons.photo className="w-4 h-4" />
            Galeria de Cortes
          </Badge>
          <h2
            id="gallery-title"
            className="heading-display text-fluid-3xl lg:fluid-4xl font-bold tracking-tight text-barber-100 mb-4"
          >
            Nosso trabalho{' '}
            <span className="text-gradient-accent">fala por si</span>
          </h2>
          <p className="text-fluid-lg text-barber-400 leading-relaxed">
            Uma seleção dos nossos melhores cortes e estilos. Cada imagem representa a dedicação e a técnica da nossa equipe.
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-2 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' as const }}
          role="tablist"
          aria-label="Filtrar por categoria"
        >
          {categories.map((category, index) => (
            <motion.button
              key={category}
              role="tab"
              aria-selected={activeCategory === category}
              aria-controls="gallery-panel"
              onClick={() => setActiveCategory(category)}
              className={clsx(
                'px-5 py-2 rounded-xl font-medium text-fluid-sm transition-all duration-300 focus-visible-ring',
                activeCategory === category
                  ? 'bg-accent-500/20 text-accent-400 border border-accent-500/30'
                  : 'text-barber-400 hover:text-barber-200 hover:bg-white/5 border border-white/10'
              )}
              variants={categoryVariants}
              custom={index}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {category}
            </motion.button>
          ))}
        </motion.div>

        {/* Gallery Grid */}
        <motion.div
          id="gallery-panel"
          role="tabpanel"
          aria-label={`Galeria de ${activeCategory}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredItems.map((item, index) => (
            <motion.article
              key={item.id}
              variants={itemVariants}
              custom={index}
              className="group relative"
            >
              <button
                onClick={() => openLightbox(item, index)}
                className="relative aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden focus-visible-ring"
                aria-label={`Ver ${item.alt} em tamanho real`}
              >
                <motion.img
                  src={item.image}
                  alt={item.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Overlay */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-t from-barber-950/90 via-transparent to-transparent flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                >
                  <div className="w-full flex items-center justify-between">
                    <div>
                      <Badge variant="accent" size="sm">{item.category}</Badge>
                      <p className="text-fluid-sm text-barber-100 font-medium mt-1 truncate">{item.alt}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-accent-400">
                      <Icons.eye className="w-5 h-5" />
                    </div>
                  </div>
                </motion.div>
                {/* Corner accent */}
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-accent-400/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-accent-400/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />
              </button>
            </motion.article>
          ))}
        </motion.div>

        {/* Load More / CTA */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5, ease: 'easeOut' as const }}
        >
          <Button
            variant="secondary"
            size="lg"
            rightIcon={<Icons.instagram />}
            onClick={() => window.open('https://instagram.com/noirbarbershop', '_blank')}
          >
            Ver Mais no Instagram
          </Button>
        </motion.div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-barber-950/98 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={`Visualizando: ${lightboxItem.alt}`}
          >
            <motion.div
              className="relative max-w-5xl max-h-[90vh] w-full"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' as const }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
              />
              <div className="absolute -top-14 right-0 flex items-center gap-2">
                <button
                  onClick={() => navigateLightbox(-1)}
                  className="w-12 h-12 rounded-xl glass flex items-center justify-center text-barber-300 hover:text-accent-400 transition-colors focus-visible-ring"
                  aria-label="Imagem anterior"
                >
                  <Icons.chevronRight className="w-6 h-6 transform rotate-180" />
                </button>
                <button
                  onClick={closeLightbox}
                  className="w-12 h-12 rounded-xl glass flex items-center justify-center text-barber-300 hover:text-accent-400 transition-colors focus-visible-ring"
                  aria-label="Fechar"
                >
                  <Icons.x className="w-6 h-6" />
                </button>
              </div>
              <button
                onClick={() => navigateLightbox(1)}
                className="absolute right-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 rounded-xl glass flex items-center justify-center text-barber-300 hover:text-accent-400 transition-colors focus-visible-ring"
                aria-label="Próxima imagem"
              >
                <Icons.chevronRight className="w-6 h-6" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-barber-950/90 to-transparent rounded-b-xl">
                <p className="text-fluid-sm text-barber-300 text-center">{lightboxItem.alt}</p>
                <p className="text-fluid-xs text-barber-500 text-center mt-1">{lightboxItem.category} · {lightboxIndex + 1} de {filteredItems.length}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
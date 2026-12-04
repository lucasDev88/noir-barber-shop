'use client';

import { motion } from 'framer-motion';
import { services } from '../../data/barbershop';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icons } from '../ui/Icons';

const serviceIcons: Record<string, keyof typeof Icons> = {
  'corte-masculino': 'scissors',
  'degrade-fade': 'sparkles',
  'corte-barra': 'user',
  'barba-completa': 'spa',
  'acabamento-sobrancelha': 'feather',
  'corte-infantil': 'baby',
  'tratamento-couro': 'droplets',
  'pigmentacao': 'palette',
};

interface ServiceCardProps {
  service: typeof services[0];
}

function ServiceCard({ service }: ServiceCardProps) {
  const iconKey = serviceIcons[service.id] || 'scissors';
  const IconComponent = Icons[iconKey];

  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' as const },
    },
  };

  return (
    <motion.article
      variants={cardVariants}
      className="group"
    >
      <Card variant="service" hover>
        <CardHeader>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center group-hover:from-accent-500/40 group-hover:to-accent-600/40 transition-all duration-500 text-accent-400">
              <IconComponent className="w-7 h-7" aria-hidden="true" />
            </div>
            {service.popular && (
              <Badge variant="accent" size="sm" dot>
                Mais Popular
              </Badge>
            )}
          </div>
          <CardTitle>{service.name}</CardTitle>
          <CardDescription>{service.description}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Features */}
          {service.features && (
            <ul className="space-y-3 mb-6" role="list">
              {service.features.map((feature, i) => (
                <motion.li
                  key={feature}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.3, ease: 'easeOut' as const }}
                  className="flex items-start gap-3 text-fluid-sm text-barber-300"
                >
                  <Icons.check className="w-5 h-5 text-accent-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{feature}</span>
                </motion.li>
              ))}
            </ul>
          )}

          {/* Price & Duration */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-4 text-fluid-sm text-barber-400">
              <span className="flex items-center gap-1.5">
                <Icons.clock className="w-4 h-4" aria-hidden="true" />
                <span>{service.duration} min</span>
              </span>
            </div>
            <div className="text-right">
              <span className="font-display font-bold text-fluid-2xl text-accent-400">
                R$ {service.price.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-fluid-xs text-barber-500 ml-1">/ sessão</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  );
}

export function Services() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' as const },
    },
  };

  return (
    <section
      id="services"
      className="section relative bg-barber-950"
      aria-labelledby="services-title"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-500/3 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-noise opacity-20" aria-hidden="true" />

      <div className="container-custom relative">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' as const }}
        >
          <Badge variant="outline" size="lg" className="mb-4">
            <Icons.sparkles className="w-4 h-4" />
            Nossos Serviços
          </Badge>
          <h2
            id="services-title"
            className="heading-display text-fluid-3xl lg:fluid-4xl font-bold tracking-tight text-barber-100 mb-4"
          >
            Serviços pensados para o{' '}
            <span className="text-gradient-accent">homem moderno</span>
          </h2>
          <p className="text-fluid-lg text-barber-400 leading-relaxed">
            Cada serviço é executado com precisão técnica e produtos premium, garantindo uma experiência única de grooming masculino.
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          role="list"
          aria-label="Lista de serviços"
        >
          {services.map((service, index) => (
            <motion.li key={service.id} variants={itemVariants} custom={index}>
              <ServiceCard service={service} />
            </motion.li>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5, ease: 'easeOut' as const }}
        >
          <Button
            variant="secondary"
            size="lg"
            rightIcon={<Icons.arrowRight />}
            onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Ver Tabela de Preços Completa
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
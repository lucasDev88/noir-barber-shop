'use client';

import { motion } from 'framer-motion';
import { pricingTiers } from '../../data/barbershop';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Icons } from '../ui/Icons';

export function Pricing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: 'easeOut' as const },
    },
  };

  const featureVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: 0.3 + i * 0.05, duration: 0.3, ease: 'easeOut' as const },
    }),
  };

  return (
    <section
      id="pricing"
      className="section relative bg-barber-950"
      aria-labelledby="pricing-title"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-500/2 to-transparent" aria-hidden="true" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-accent-500/5 blur-3xl" aria-hidden="true" />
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
            <Icons.award className="w-4 h-4" />
            Investimento no Seu Estilo
          </Badge>
          <h2
            id="pricing-title"
            className="heading-display text-fluid-3xl lg:fluid-4xl font-bold tracking-tight text-barber-100 mb-4"
          >
            Planos transparentes,{' '}
            <span className="text-gradient-accent">sem surpresas</span>
          </h2>
          <p className="text-fluid-lg text-barber-400 leading-relaxed">
            Escolha a experiência que melhor se adapta ao seu estilo. Todos os planos incluem produtos premium e atendimento personalizado.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          role="list"
          aria-label="Planos de preços"
        >
          {pricingTiers.map((tier, index) => (
            <motion.article
              key={tier.id}
              variants={cardVariants}
              custom={index}
              className="relative"
            >
              <Card variant="pricing" popular={tier.popular}>
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge variant="accent" size="sm">
                      Mais Escolhido
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-6 border-b border-white/10">
                  <CardTitle className="text-fluid-xl">{tier.name}</CardTitle>
                  <CardDescription className="mt-2 text-barber-300">{tier.description}</CardDescription>
                </CardHeader>

                <CardContent className="text-center mb-6">
                  <div className="flex items-baseline justify-center gap-1 mb-2">
                    <span className="font-display font-bold text-fluid-5xl text-barber-100">R$</span>
                    <span className="font-display font-bold text-fluid-5xl text-accent-400">{tier.price.toFixed(2).replace('.', ',')}</span>
                    <span className="font-medium text-fluid-lg text-barber-500 self-end mb-1">/ sessão</span>
                  </div>
                  {tier.popular && (
                    <p className="text-fluid-sm text-accent-300 flex items-center justify-center gap-1">
                      <Icons.zap className="w-4 h-4" />
                      Melhor custo-benefício
                    </p>
                  )}
                </CardContent>

                <CardContent>
                  <ul className="space-y-4" role="list">
                    {tier.services.map((service, i) => (
                      <motion.li
                        key={service}
                        variants={featureVariants}
                        custom={i}
                        className="flex items-start gap-3 text-fluid-sm text-barber-300 text-left"
                      >
                        <div className="w-5 h-5 rounded-lg bg-accent-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icons.check className="w-3 h-3 text-accent-400" aria-hidden="true" />
                        </div>
                        <span>{service}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="justify-center">
                  <Button
                    variant={tier.popular ? 'primary' : 'secondary'}
                    size="lg"
                    fullWidth={true}
                    rightIcon={<Icons.arrowRight />}
                    onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    {tier.cta}
                  </Button>
                </CardFooter>
              </Card>
            </motion.article>
          ))}
        </motion.div>

        {/* Note */}
        <motion.p
          className="text-center text-fluid-sm text-barber-500 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5, ease: 'easeOut' as const }}
        >
          * Todos os valores são ilustrativos. Consulte disponibilidade e agende sua avaliação personalizada.
        </motion.p>
      </div>
    </section>
  );
}
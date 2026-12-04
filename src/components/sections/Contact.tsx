'use client';

import { motion } from 'framer-motion';
import { contactInfo, whatsappMessage } from '../../data/barbershop';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Icons } from '../ui/Icons';

export function Contact() {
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
      transition: { duration: 0.6, ease: 'easeOut' as const },
    },
  };

  const scrollToSection = (href: string) => {
    const sectionId = href.replace('#', '');
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="contact"
      className="section relative bg-barber-950"
      aria-labelledby="contact-title"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-500/2 to-transparent" aria-hidden="true" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-accent-500/3 blur-3xl" aria-hidden="true" />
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
            <Icons.mapPin className="w-4 h-4" />
            Contato & Localização
          </Badge>
          <h2
            id="contact-title"
            className="heading-display text-fluid-3xl lg:fluid-4xl font-bold tracking-tight text-barber-100 mb-4"
          >
            Venha nos{' '}
            <span className="text-gradient-accent">visitar</span>
          </h2>
          <p className="text-fluid-lg text-barber-400 leading-relaxed">
            Estamos localizados no coração de São Paulo. Agende seu horário ou venha nos conhecer pessoalmente.
          </p>
        </motion.div>

        {/* Contact Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Info Cards */}
          <motion.div
            className="lg:col-span-1 space-y-6"
            variants={itemVariants}
            custom={0}
          >
            {/* Address Card */}
            <Card variant="glass" hover className="p-6 lg:p-8">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center text-accent-400 mb-4">
                  <Icons.mapPin className="w-6 h-6" />
                </div>
                <CardTitle>Endereço</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-barber-300">
                <address className="not-italic text-fluid-base leading-relaxed">
                  <p>{contactInfo.address.street}</p>
                  <p>{contactInfo.address.neighborhood}</p>
                  <p>{contactInfo.address.city} - {contactInfo.address.state}</p>
                  <p>{contactInfo.address.zip}</p>
                </address>
                <Button
                  variant="secondary"
                  size="md"
                  leftIcon={<Icons.mapPin />}
                  onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(contactInfo.address.street + ', ' + contactInfo.address.city)}`, '_blank')}
                >
                  Ver no Mapa
                </Button>
              </CardContent>
            </Card>

            {/* Phone Card */}
            <Card variant="glass" hover className="p-6 lg:p-8">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center text-accent-400 mb-4">
                  <Icons.phone className="w-6 h-6" />
                </div>
                <CardTitle>Telefone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-barber-300">
                <a
                  href={`tel:${contactInfo.phone.replace(/\D/g, '')}`}
                  className="text-fluid-base hover:text-accent-400 transition-colors"
                >
                  {contactInfo.phone}
                </a>
                <p className="text-fluid-sm text-barber-500">Ligação gratuita</p>
              </CardContent>
            </Card>

            {/* Email Card */}
            <Card variant="glass" hover className="p-6 lg:p-8">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center text-accent-400 mb-4">
                  <Icons.mail className="w-6 h-6" />
                </div>
                <CardTitle>E-mail</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-barber-300">
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="text-fluid-base hover:text-accent-400 transition-colors"
                >
                  {contactInfo.email}
                </a>
                <p className="text-fluid-sm text-barber-500">Respondemos em até 24h</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* WhatsApp & Hours */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            variants={itemVariants}
            custom={1}
          >
            {/* WhatsApp CTA Card */}
            <Card variant="glass" hover className="p-6 lg:p-8 border-green-500/30 bg-green-500/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-transparent" aria-hidden="true" />
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-green-600/20 flex items-center justify-center text-green-400 mb-4">
                  <Icons.messageSquare className="w-6 h-6" />
                </div>
                <CardTitle>Agende pelo WhatsApp</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10 space-y-4">
                <p className="text-barber-300 text-fluid-base leading-relaxed">
                  A forma mais rápida e prática de agendar seu horário. Nossa equipe está pronta para atender você.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<Icons.messageSquare />}
                    className="w-full sm:w-auto"
                    onClick={() => window.open(`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`, '_blank')}
                  >
                    Abrir WhatsApp
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    leftIcon={<Icons.clock />}
                    className="w-full sm:w-auto"
                    onClick={() => scrollToSection('#pricing')}
                  >
                    Ver Preços
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-fluid-sm text-green-400 pt-2 border-t border-white/10">
                  <Icons.check className="w-4 h-4" />
                  <span>Resposta em poucos minutos</span>
                </div>
              </CardContent>
            </Card>

            {/* Hours Card */}
            <Card variant="glass" hover className="p-6 lg:p-8">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center text-accent-400 mb-4">
                  <Icons.clock className="w-6 h-6" />
                </div>
                <CardTitle>Horário de Funcionamento</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 rounded-xl bg-white/5">
                    <dt className="font-medium text-barber-100">Segunda a Sexta</dt>
                    <dd className="text-barber-300">{contactInfo.hours.weekdays}</dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 rounded-xl bg-white/5">
                    <dt className="font-medium text-barber-100">Sábado</dt>
                    <dd className="text-barber-300">{contactInfo.hours.saturday}</dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 rounded-xl bg-white/5">
                    <dt className="font-medium text-barber-100">Domingo</dt>
                    <dd className="text-barber-500">{contactInfo.hours.sunday}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card variant="glass" hover className="p-6 lg:p-8">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center text-accent-400 mb-4">
                  <Icons.instagram className="w-6 h-6" />
                </div>
                <CardTitle>Redes Sociais</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={contactInfo.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-barber-300 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300"
                  >
                    <Icons.instagram className="w-5 h-5" />
                    <span className="font-medium">Instagram</span>
                  </a>
                  <a
                    href={contactInfo.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-barber-300 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300"
                  >
                    <Icons.facebook className="w-5 h-5" />
                    <span className="font-medium">Facebook</span>
                  </a>
                  <a
                    href={contactInfo.social.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-barber-300 hover:text-accent-400 hover:border-accent-400/50 hover:bg-white/10 transition-all duration-300"
                  >
                    <Icons.tiktok className="w-5 h-5" />
                    <span className="font-medium">TikTok</span>
                  </a>
                </div>
                <p className="text-fluid-sm text-barber-500 mt-4">
                  Siga-nos para dicas de estilo, bastidores e promoções exclusivas.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Map Placeholder */}
        <motion.div
          className="mt-16 rounded-2xl overflow-hidden border border-white/10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5, ease: 'easeOut' as const }}
        >
          <div className="aspect-video bg-barber-900 relative flex items-center justify-center">
            <div className="text-center p-8">
              <Icons.mapPin className="w-12 h-12 text-accent-400/50 mx-auto mb-4" />
              <p className="text-barber-400 text-fluid-lg mb-2">Localização no Mapa</p>
              <p className="text-barber-500 text-fluid-sm mb-6">
                Clique no botão "Ver no Mapa" acima para abrir no Google Maps
              </p>
              <Button
                variant="secondary"
                leftIcon={<Icons.mapPin />}
                onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(contactInfo.address.street + ', ' + contactInfo.address.city)}`, '_blank')}
              >
                Abrir no Google Maps
              </Button>
            </div>
            {/* Decorative overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-barber-950/80 via-transparent to-transparent" aria-hidden="true" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
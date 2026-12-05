import { useBookingStore } from '../store/bookingStore';
import { useState, useEffect } from 'react';
import { Button } from '../components/ui';
import { Card } from '../components/ui';
import { Icons } from '../components/ui/Icons';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SERVICES } from '../data/mockData';

// Mock data for next appointment
const nextAppointment = {
  service: { id: '1', name: 'Corte Clássico', description: 'Corte tradicional', price: 80, durationMinutes: 45, icon: 'cut', imageUrl: '/assets/services/cut.svg', popular: true },
  professional: { id: '1', name: 'Rafael Silva', photoUrl: '/assets/professionals/rafael.jpg', bio: 'Especialista em cortes modernos', role: 'Professional', specialties: ['Corte Moderno', 'Barba Premium'] },
  date: '2026-01-15',
  time: '10:00',
  status: 'CONFIRMED' as any,
};

const HomePage = () => {
  const navigate = useNavigate();
  const { appointment } = useBookingStore.getState();
  const [nextAppointmentData, setNextAppointmentData] = useState<typeof nextAppointment | null>(null);
  const setSelectedServiceStore = useBookingStore((state) => state.setSelectedService);

  // For demo purposes, we'll set the next appointment data
  useEffect(() => {
    setNextAppointmentData(nextAppointment);
  }, []);

  // Determine next appointment from booking store or mock
  const upcomingAppointment = appointment || nextAppointmentData;

  return (
    <div className="min-h-screen bg-barber-950 text-white">
        {/* ============================================
             HERO SECTION - Futuristic Aurora Background (Full Width)
             ============================================ */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden clip-diagonal w-full">
          {/* Aurora Background Layer - Full viewport width */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-barber-950 via-barber-900/50 to-barber-950">
            <div className="aurora-blob blob-1" />
            <div className="aurora-blob blob-2" />
            <div className="aurora-blob blob-3" />
            <div className="aurora-blob blob-4" />
            <div className="noise-overlay" />
            <div className="grid-pattern" />
          </div>

          {/* Content with Staggered Entrance */}
          <div className="relative z-10 text-center px-4 stagger-children">
            <motion.h1
              className="text-fluid-5xl md:text-fluid-6xl lg:text-fluid-7xl font-bold mb-6 gradient-text-enhanced"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              NOIR <span className="text-accent-400">BARBER SHOP</span>
            </motion.h1>

            <motion.p
              className="text-fluid-xl md:text-fluid-2xl lg:text-fluid-3xl mb-10 text-gray-200/90 max-w-3xl mx-auto font-light leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              O futuro da barbearia chegou. Experiência premium, tecnologia avançada e um toque de sofisticação.
            </motion.p>

            {/* CTA Buttons - Enhanced Variants */}
            <motion.div
              className="flex flex-col sm:flex-row justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Button
                variant="gradient"
                size="xl"
                leftIcon={<Icons name="rocket" className="w-5 h-5" />}
                onClick={() => navigate('/booking')}
                className="group cursor-pointer rounded-2xl"
              >
                Agendar Agora
                <motion.span
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              </Button>
              <Button
                variant="glass"
                size="xl"
                leftIcon={<Icons name="scissors" className="w-5 h-5" />}
                onClick={() => navigate('/services')}
                className="group cursor-pointer"
              >
                Ver Serviços
                <motion.span
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
                />
              </Button>
            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
              className="absolute bottom-16 md:bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <span className="text-fluid-xs uppercase tracking-widest">Scroll</span>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Icons name="chevron-down" className="w-6 h-6" />
              </motion.div>
            </motion.div>
          </div>

          {/* Diagonal Bottom Fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 md:h-48 bg-gradient-to-t from-barber-950 to-transparent -z-10" />
        </section>

      {/* Container for remaining sections */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* ============================================
             DIAGONAL TRANSITION SEPARATOR
             ============================================ */}
        <div className="relative -mt-px h-px w-full diagonal-separator">
          <motion.div
            className="absolute top-0 left-0 h-full w-full"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
              transform: 'skewY(-3deg)',
              transformOrigin: 'left',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.8, duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </div>

        {/* ============================================
             SERVICES SECTION - Futuristic Cards
             ============================================ */}
        <section className="relative clip-diagonal-reverse-subtle -mt-px pt-16 pb-16 md:pb-24">
          <div className="relative z-10">
            {/* Section Header */}
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <h2 className="text-fluid-3xl md:text-fluid-4xl font-bold mb-4 gradient-text-enhanced">
                Nossos Serviços
              </h2>
              <p className="text-fluid-lg text-gray-300 max-w-2xl mx-auto">
                Selecione o serviço que melhor combina com seu estilo e agende com facilidade.
              </p>
            </motion.div>

            {/* Services Grid with Staggered Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICES.slice(0, 6).map((service, index) => (
                <motion.article
                  key={service.id}
                  layout
                  initial={{ opacity: 0, y: 30, rotateX: -10 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    delay: index * 0.1,
                  }}
                  whileHover={{
                    y: -8,
                    scale: 1.02,
                    rotateX: 5,
                    transition: { duration: 0.3, ease: 'easeOut' },
                  }}
                  className="group relative glassmorphism overflow-hidden cursor-pointer"
                  style={{
                    perspective: 1000,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, box-shadow',
                  }}
                  onClick={() => {
                    setSelectedServiceStore(service);
                    navigate('/booking');
                  }}
                >
                  {/* Animated Gradient Border */}
                  <motion.div
                    className="absolute inset-0 border-gradient-animated rounded-xl -z-10"
                    animate={{ borderRadius: ['1.5rem', '1.5rem'] }}
                  />

                  {/* Glow Overlay on Hover */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-accent-400/20 via-transparent to-transparent rounded-xl opacity-0"
                    animate={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  />

                  {/* Shimmer Sweep */}
                  <motion.div
                    className="absolute inset-0 shimmer"
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'linear' }}
                  />

                  {/* Card Content */}
                  <div className="relative p-6 transform-gpu">
                    {/* Icon Container */}
                    <div className="flex justify-center mb-4">
                      <motion.div
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-400/20 to-accent-500/10 flex items-center justify-center border border-accent-400/30"
                      >
                        <Icons name={service.icon} className="w-8 h-8 text-accent-400" />
                      </motion.div>
                    </div>

                    <h3 className="text-xl font-semibold text-white text-center mb-2 group-hover:text-accent-300 transition-colors duration-300">
                      {service.name}
                    </h3>
                    <p className="text-gray-400 text-sm text-center mb-4 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="flex items-center justify-center gap-4 text-gray-400 text-sm mb-4">
                      <span>R$ {service.price.toFixed(2).replace('.', ',')}</span>
                      <span className="text-gray-600">•</span>
                      <span>{service.durationMinutes} min</span>
                    </div>

                    <AnimatePresence mode="popLayout">
                      {service.popular && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8, y: 10 }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            boxShadow: ['0 0 0 rgba(245,158,11,0)', '0 0 20px rgba(245,158,11,0.5)', '0 0 0 rgba(245,158,11,0)']
                          }}
                          exit={{ opacity: 0, scale: 0.8, y: -10 }}
                          transition={{
                            type: 'spring',
                            stiffness: 300,
                            damping: 30,
                            duration: 2
                          }}
                          className="inline-block mx-auto block w-fit bg-gradient-to-r from-accent-400 to-accent-500 text-barber-950 text-xs px-3 py-1 rounded-full font-semibold"
                        >
                          Popular
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* CTA Button - Glass Variant */}
                    <Button
                      variant="glass"
                      fullWidth
                      className="mt-4 group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      leftIcon={
                        <motion.span
                          className="flex items-center"
                          whileHover={{ x: 4 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        >
                          <Icons name="arrow-right" className="w-4 h-4" />
                        </motion.span>
                      }
                    >
                      Agendar
                    </Button>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* View All Button */}
            <motion.div
              className="text-center mt-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Button
                variant="ghost"
                size="md"
                leftIcon={<Icons name="arrow-right" className="w-4 h-4" />}
                onClick={() => navigate('/services')}
                className="cursor-pointer"
              >
                Ver todos os serviços
              </Button>
            </motion.div>
          </div>
        </section>

        {/* ============================================
             NEXT APPOINTMENT SECTION
             ============================================ */}
        <section className="pt-16 pb-16 md:pb-24">
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-fluid-3xl md:text-fluid-4xl font-bold mb-4 gradient-text-enhanced">
              Próximo Agendamento
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {upcomingAppointment ? (
              <Card variant="glass-border" shadow="heavy" className="p-6 hover3d hoverGlow animatedBorder">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-gray-400 text-sm">Serviço</p>
                    <p className="text-xl font-bold text-white mt-1">{upcomingAppointment.service.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Profissional</p>
                    <p className="text-xl font-bold text-white mt-1">{upcomingAppointment.professional.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Data</p>
                    <p className="text-xl font-bold text-white mt-1">
                      {new Date(upcomingAppointment.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Horário</p>
                    <p className="text-xl font-bold text-white mt-1">{upcomingAppointment.time}</p>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <span className="text-green-400 font-semibold flex items-center gap-2">
                    <Icons name="check-circle" className="w-4 h-4" />
                    {upcomingAppointment.status === 'CONFIRMED' ? 'Confirmado' :
                     upcomingAppointment.status === 'SCHEDULED' ? 'Agendado' :
                     upcomingAppointment.status}
                  </span>
                  <Button
                    variant="glass"
                    size="sm"
                    leftIcon={<Icons name="arrow-right" className="w-4 h-4" />}
                    onClick={() => navigate('/profile')}
                  >
                    Ver detalhes
                  </Button>
                </div>
              </Card>
            ) : (
              <Card variant="glass-glow" shadow="light" className="p-12 text-center hover3d">
                <Icons name="calendar" className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                <p className="text-lg text-gray-300 mb-4">Nenhum agendamento futuro</p>
                <Button
                  variant="gradient"
                  size="lg"
                  leftIcon={<Icons name="rocket" className="w-5 h-5" />}
                  onClick={() => navigate('/booking')}
                >
                  Agendar Agora
                </Button>
              </Card>
            )}
          </motion.div>
        </section>

        {/* ============================================
             ABOUT / INFORMATION SECTION
             ============================================ */}
        <section className="pt-16 pb-24">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-fluid-3xl md:text-fluid-4xl font-bold mb-4 gradient-text-enhanced">
              Sobre a NOIR
            </h2>
            <p className="text-fluid-lg text-gray-300 max-w-2xl mx-auto">
              A NOIR BARBER SHOP é mais do que uma barbearia - é uma experiência. Com design futurista, atendimento personalizado e tecnologia de ponta, oferecemos serviços de alta qualidade em um ambiente exclusivo.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {[
              { icon: 'scissors', title: 'Cortes Premium', desc: 'Técnicas modernas e clássicas' },
              { icon: 'sparkles', title: 'Barba & Estilo', desc: 'Modelagem com produtos de alta qualidade' },
              { icon: 'star', title: 'Experiência VIP', desc: 'Ambiente exclusivo e atendimento personalizado' },
            ].map((item, index) => (
              <Card
                key={item.title}
                variant="glass-border"
                shadow="medium"
                className="text-center hover3d hoverGlow animatedBorder"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 3 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-400/20 to-accent-500/10 flex items-center justify-center border border-accent-400/30"
                >
                  <Icons name={item.icon} className="w-7 h-7 text-accent-400" />
                </motion.div>
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </Card>
            ))}
          </motion.div>

          <motion.div
            className="flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Button
              variant="outline"
              size="lg"
              leftIcon={<Icons name="book-open" className="w-5 h-5" />}
              onClick={() => navigate('/about')}
            >
              Conheça Nossa História
            </Button>
          </motion.div>
        </section>

        {/* ============================================
             FOOTER
             ============================================ */}
        <footer className="border-t border-white/10 pt-8 pb-16">
          <div className="text-center text-gray-400 text-sm">
            <p className="font-medium mb-2">NOIR BARBER SHOP</p>
            <p>© 2026 NOIR BARBER SHOP. Todos os direitos reservados.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;
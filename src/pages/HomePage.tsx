import { useBookingStore } from '../store/bookingStore';
import { useState, useEffect } from 'react';
import { Button } from '../components/ui/primitives/Button';
import { Card } from '../components/ui/primitives/Card';
import { Badge } from '../components/ui/primitives/Badge';
import { Icons } from '../components/ui/Icons';
import { useNavigate } from 'react-router-dom';
import { SERVICES } from '../data/mockData';
import { serviceService, appointmentService } from '../services';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { ScrollReveal } from '../components/ui/motion/ScrollReveal';
import { StaggeredList, StaggeredListItem } from '../components/ui/motion/StaggeredList';
import { TextReveal } from '../components/ui/motion/TextReveal';

const HomePage = () => {
  const navigate = useNavigate();
  const { appointment: storeAppointment } = useBookingStore.getState();
  const { user, isAuthenticated } = useAuth();
  const [nextAppointmentData, setNextAppointmentData] = useState<any>(null);
  const setSelectedServiceStore = useBookingStore((state) => state.setSelectedService);

  // Tech-styled Service Card Component
  const ServiceCard = ({
    service,
    onClick,
  }: {
    service: typeof SERVICES[0];
    onClick: () => void;
  }) => (
    <Card
      variant="glassmorphism"
      shadow="medium"
      interactive
      padding="lg"
      radius="xl"
      className="relative overflow-hidden group flex flex-col h-full"
      onClick={onClick}
    >
      {/* Tech border glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {/* Top accent line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-accent-400 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Icon with tech ring */}
        <div className="flex justify-center mb-5 relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full rounded-full border border-accent-400/30 animate-pulse-slow" />
            <div className="w-16 h-16 rounded-full border border-accent-400/50 animate-pulse-slow delay-500" />
          </div>
          <Icons name={service.icon} className="w-10 h-10 text-accent-400 relative z-10" animated="float" />
        </div>

        {/* Service name with tech underline */}
        <h3 className="text-lg font-semibold text-white text-center mb-2 relative flex-shrink-0">
          {service.name}
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-accent-400 group-hover:w-3/4 transition-all duration-300" />
        </h3>

        {/* Description - grows to fill space */}
        <p className="text-gray-400 text-sm mb-4 leading-relaxed flex-1">
          {service.description}
        </p>

        {/* Tech stats bar */}
        <div className="flex items-center justify-center gap-4 mb-4 pt-4 border-t border-white/5 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-sm text-gray-400">
            <Icons name="clock" className="w-4 h-4 text-accent-400/80" />
            <span className="font-mono text-white">{service.durationMinutes} min</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-1.5 text-sm text-gray-400">
            <Icons name="credit-card" className="w-4 h-4 text-accent-400/80" />
            <span className="font-mono text-accent-400">R$ {service.price.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        {/* Popular badge with tech style */}
        {service.popular && (
          <div className="text-center flex-shrink-0">
            <Badge variant="warning" size="sm" dot className="bg-accent-400/20 border-accent-400/30 text-accent-300 animate-badge-pulse">
              <Icons name="star" className="w-3 h-3 mr-1" />
              Popular
            </Badge>
          </div>
        )}
      </div>
    </Card>
  );

  // Fetch popular services from API in background (no loading UI - instant mock render)
  const { data: _popularServices } = useQuery({
    queryKey: ['services', 'popular'],
    queryFn: () => serviceService.getPopular(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch user's next appointment from API
  const { data: userAppointments } = useQuery({
    queryKey: ['appointments', 'client', user?.id],
    queryFn: () => appointmentService.getByClient(user!.id),
    enabled: isAuthenticated && !!user,
    retry: 1,
  });

  // Determine next appointment from booking store or user appointments
  useEffect(() => {
    if (userAppointments && userAppointments.length > 0) {
      const upcoming = userAppointments
        .filter((a: any) => a.status === 'CONFIRMED' || a.status === 'SCHEDULED')
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
      if (upcoming) {
        setNextAppointmentData({
          service: upcoming.service,
          professional: upcoming.professional,
          date: upcoming.date,
          time: upcoming.time,
          status: upcoming.status,
        });
      }
    }
  }, [userAppointments]);

  // Also check store appointment (for just-booked appointments)
  const upcomingAppointment = storeAppointment || nextAppointmentData;

  // Mock next appointment for demo when not authenticated
  const mockNextAppointment = {
    service: { id: '1', name: 'Corte Clássico', description: 'Corte tradicional', price: 80, durationMinutes: 45, icon: 'cut', imageUrl: '/assets/services/cut.svg', popular: true },
    professional: { id: '1', name: 'Rafael Silva', photoUrl: '/assets/professionals/rafael.jpg', bio: 'Especialista em cortes modernos', role: 'Professional', specialties: ['Corte Moderno', 'Barba Premium'] },
    date: '2026-01-15',
    time: '10:00',
    status: 'CONFIRMED' as const,
  };

  const displayAppointment = upcomingAppointment || (!isAuthenticated ? mockNextAppointment : null);

  // Use mock data for instant render (exact master visual), API data enhances in background
  const servicesToRender = SERVICES.slice(0, 6);

  const infoCards = [
    { icon: 'scissors', title: 'Cortes Premium', desc: 'Técnicas modernas e clássicas' },
    { icon: 'sparkles', title: 'Barba & Estilo', desc: 'Modelagem com produtos de alta qualidade' },
    { icon: 'star', title: 'Experiência VIP', desc: 'Ambiente exclusivo e atendimento personalizado' },
  ];

  return (
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="relative">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-400/5 via-transparent to-violet-500/5" />
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          {/* Hero Section - Enhanced with TextReveal and Parallax */}
          <ScrollReveal direction="up" className="mb-16">
            <div className="text-center py-16 md:py-24">
              <TextReveal
                as="h1"
                split="words"
                staggerChildren={0.05}
                delayChildren={0.1}
                className="text-5xl md:text-6xl font-bold mb-6 gradient-text"
              >
                NOIR BARBER SHOP
              </TextReveal>
              <TextReveal
                as="p"
                split="words"
                staggerChildren={0.03}
                delayChildren={0.3}
                className="text-xl md:text-2xl mb-8 text-gray-300 max-w-2xl mx-auto"
              >
                O futuro da barbearia chegou. Experiência premium, tecnologia avançada e um toque de sofisticação.
              </TextReveal>
              <ScrollReveal direction="up" delay={0.5}>
                <div className="flex justify-center gap-4">
                  <Button
                    variant="gradient"
                    size="lg"
                    onClick={() => navigate('/booking')}
                    leftIcon={<Icons name="rocket" className="w-5 h-5" animated="bounce" />}
                  >
                    Agendar Agora
                  </Button>
                  <Button
                    variant="glass"
                    size="lg"
                    onClick={() => navigate('/services')}
                    rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
                  >
                    Ver Serviços
                  </Button>
                </div>
              </ScrollReveal>
            </div>
          </ScrollReveal>

          {/* Services Highlight - Enhanced with StaggeredList and ScrollReveal */}
          <ScrollReveal direction="up" className="mb-20">
            <div className="mb-8">
              <TextReveal
                as="h2"
                split="words"
                staggerChildren={0.05}
                className="text-3xl font-bold"
              >
                Nossos Serviços
              </TextReveal>
              <Button variant="ghost" size="sm" onClick={() => navigate('/services')} className="mt-4">
                Ver todos
              </Button>
            </div>
            <TextReveal
              as="p"
              split="words"
              staggerChildren={0.03}
              delayChildren={0.2}
              className="text-lg text-gray-300 max-w-2xl mx-auto"
            >
              Selecione o serviço que melhor combina com seu estilo e agende com facilidade.
            </TextReveal>

            <StaggeredList
              staggerChildren={0.08}
              delayChildren={0.3}
              itemVariant="scale"
              as="div"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10"
            >
              {servicesToRender.map((service) => (
                <StaggeredListItem key={service.id} className="cursor-pointer h-full">
                  <ServiceCard
                    service={service}
                    onClick={() => {
                      setSelectedServiceStore(service);
                      navigate('/booking');
                    }}
                  />
                </StaggeredListItem>
              ))}
            </StaggeredList>
          </ScrollReveal>

          {/* Next Appointment - Enhanced with ScrollReveal */}
          <ScrollReveal direction="up" className="mb-16">
            <TextReveal
              as="h2"
              split="words"
              staggerChildren={0.05}
              className="text-3xl font-bold mb-4"
            >
              Próximo Agendamento
            </TextReveal>
            {displayAppointment ? (
              <Card variant="glassmorphism" shadow="heavy" padding="lg" radius="xl" className="hover-lift">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <ScrollReveal direction="up" delay={0.1}>
                    <div>
                      <p className="text-gray-400 text-sm">Serviço</p>
                      <p className="text-xl font-bold text-white mt-1">{displayAppointment.service.name}</p>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={0.15}>
                    <div>
                      <p className="text-gray-400 text-sm">Profissional</p>
                      <p className="text-xl font-bold text-white mt-1">{displayAppointment.professional.name}</p>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={0.2}>
                    <div>
                      <p className="text-gray-400 text-sm">Data</p>
                      <p className="text-xl font-bold text-white mt-1">
                        {new Date(displayAppointment.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction="up" delay={0.25}>
                    <div>
                      <p className="text-gray-400 text-sm">Horário</p>
                      <p className="text-xl font-bold text-white mt-1">{displayAppointment.time}</p>
                    </div>
                  </ScrollReveal>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
                  <ScrollReveal direction="left" delay={0.3}>
                    <span className="text-green-400 font-semibold flex items-center gap-2">
                      <Icons name="check-circle" className="w-4 h-4" animated="pulse" />
                      {displayAppointment.status === 'CONFIRMED' ? '✓ Confirmado' :
                       displayAppointment.status === 'SCHEDULED' ? '⏳ Agendado' :
                       displayAppointment.status}
                    </span>
                  </ScrollReveal>
                  <ScrollReveal direction="right" delay={0.35}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/profile')}
                      rightIcon={<Icons name="arrow-right" className="w-4 h-4" />}
                    >
                      Ver detalhes
                    </Button>
                  </ScrollReveal>
                </div>
              </Card>
            ) : (
              <Card variant="glassmorphism" shadow="light" padding="xl" radius="xl" className="text-center">
                <Icons name="calendar" className="w-16 h-16 mx-auto text-gray-600 mb-4" animated="float" />
                <p className="text-lg text-gray-300 mb-4">Nenhum agendamento futuro</p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/booking')}
                  leftIcon={<Icons name="calendar-plus" className="w-5 h-5" />}
                >
                  Agendar Agora
                </Button>
              </Card>
            )}
          </ScrollReveal>

          {/* Information Section - Enhanced with StaggeredList */}
          <ScrollReveal direction="up" className="mb-20">
            <div className="mb-8">
              <TextReveal
                as="h2"
                split="words"
                staggerChildren={0.05}
                className="text-3xl font-bold"
              >
                Sobre a NOIR
              </TextReveal>
            </div>
            <TextReveal
              as="p"
              split="words"
              staggerChildren={0.03}
              delayChildren={0.2}
              className="text-lg text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed"
            >
              A NOIR BARBER SHOP é mais do que uma barbearia - é uma experiência. Com design futurista, atendimento personalizado e tecnologia de ponta, oferecemos serviços de alta qualidade em um ambiente exclusivo.
            </TextReveal>

            <StaggeredList
              staggerChildren={0.1}
              delayChildren={0.3}
              itemVariant="slideRight"
              as="div"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
            >
              {infoCards.map((item) => (
                <StaggeredListItem key={item.title} className="h-full">
                  <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="text-center hover-lift flex flex-col h-full">
                    <div className="relative w-16 h-16 mx-auto mb-5 flex-shrink-0">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-full rounded-full border border-accent-400/30 animate-pulse-slow" />
                      </div>
                      <Icons name={item.icon} className="w-8 h-8 text-accent-400 relative z-10" animated="float" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex-shrink-0">{item.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed flex-1">{item.desc}</p>
                  </Card>
                </StaggeredListItem>
              ))}
            </StaggeredList>

            <ScrollReveal direction="up" delay={0.5}>
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/about')}
                  rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
                >
                  Conheça Nossa História
                </Button>
              </div>
            </ScrollReveal>
          </ScrollReveal>

          {/* Footer */}
          <footer className="mt-24 text-center text-gray-400 text-sm border-t border-white/10 pt-8">
            © 2026 NOIR BARBER SHOP. Todos os direitos reservados.
          </footer>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
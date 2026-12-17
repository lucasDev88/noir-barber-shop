import { useBookingStore } from '../store/bookingStore';
import { useState, useMemo } from 'react';
import type { Service } from '../types';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/primitives/Card';
import { Icons } from '../components/ui/Icons';
import { Button } from '../components/ui/primitives/Button';
import { Input } from '../components/ui/primitives/Input';
import { Badge } from '../components/ui/primitives/Badge';
import { Skeleton } from '../components/ui/primitives/Skeleton';
import { serviceService } from '../services';
import { useQuery } from '@tanstack/react-query';
import { ScrollReveal } from '../components/ui/motion/ScrollReveal';
import { StaggeredList, StaggeredListItem } from '../components/ui/motion/StaggeredList';
import { TextReveal } from '../components/ui/motion/TextReveal';

const ServicesPage = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const setSelectedServiceStore = useBookingStore((state) => state.setSelectedService);

  const { data: services, isLoading } = useQuery({
    queryKey: ['services', 'all'],
    queryFn: () => serviceService.getAll(),
  });

  const filteredServices = useMemo(() => {
    if (!services) return [];
    return services.filter(service =>
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [services, searchQuery]);

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setSelectedServiceStore(service);
    navigate('/booking');
  };

  const ServiceCard = ({ service, isSelected }: { service: Service; isSelected: boolean }) => (
    <Card
      variant="glassmorphism"
      shadow={isSelected ? 'heavy' : 'medium'}
      interactive
      padding="lg"
      radius="xl"
      className={`relative overflow-hidden group cursor-pointer transition-all duration-300 flex flex-col h-full ${
        isSelected ? 'ring-2 ring-accent-400 scale-[1.02]' : ''
      }`}
      onClick={() => handleSelectService(service)}
    >
      {/* Tech border glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {/* Top accent line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-accent-400 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />

      {isSelected && (
        <div className="absolute -top-2 -right-2 z-10">
          <Badge variant="success" size="sm" dot className="bg-green-500/20 border-green-500/30 text-green-400">
            Selecionado
          </Badge>
        </div>
      )}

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
        <p className="text-gray-400 text-sm mb-4 leading-relaxed text-center flex-1">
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

  const ServiceSkeleton = () => (
    <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="animate-pulse flex flex-col h-full">
      <Skeleton className="w-12 h-12 mx-auto rounded-full mb-4" variant="circular" />
      <Skeleton className="w-3/4 h-6 mx-auto rounded mb-2" variant="text" />
      <Skeleton className="w-1/2 h-4 mx-auto rounded mb-2" variant="text" />
      <Skeleton className="w-1/3 h-4 mx-auto rounded" variant="text" />
      <div className="flex-1" />
      <Skeleton className="w-full h-8 mx-auto rounded" variant="text" />
    </Card>
  );

  return (
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="relative">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-400/5 via-transparent to-violet-500/5" />
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          {/* Header */}
          <ScrollReveal direction="up" className="mb-8">
            <TextReveal
              as="h1"
              split="words"
              staggerChildren={0.05}
              className="text-4xl font-bold mb-6 gradient-text"
            >
              Nossos Serviços
            </TextReveal>
            <TextReveal
              as="p"
              split="words"
              staggerChildren={0.03}
              delayChildren={0.2}
              className="text-xl mb-8 text-gray-300"
            >
              Explore nossa seleção de cortes, barbas e tratamentos premium.
            </TextReveal>
          </ScrollReveal>

          {/* Search */}
          <ScrollReveal direction="up" delay={0.2} className="mb-8">
            <div className="relative max-w-md">
              <Icons
                name="search"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
              />
              <Input
                placeholder="Buscar serviços..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftElement={<Icons name="search" className="w-5 h-5 text-gray-500" />}
                className="pl-10"
                variant="outline"
                size="md"
              />
            </div>
          </ScrollReveal>

          {/* Services Grid */}
          <ScrollReveal direction="up" delay={0.3}>
            <StaggeredList
              staggerChildren={0.06}
              delayChildren={0.1}
              itemVariant="scale"
              as="div"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <StaggeredListItem key={i} className="h-full">
                      <ServiceSkeleton />
                    </StaggeredListItem>
                  ))
                : filteredServices.map((service) => (
                    <StaggeredListItem key={service.id} className="h-full">
                      <ServiceCard
                        service={service}
                        isSelected={selectedService?.id === service.id}
                      />
                    </StaggeredListItem>
                  ))}
            </StaggeredList>
          </ScrollReveal>

          {/* Empty State */}
          {!isLoading && filteredServices.length === 0 && (
            <ScrollReveal direction="up" delay={0.4} className="mt-8">
              <Card variant="glassmorphism" shadow="light" padding="xl" radius="xl" className="text-center">
                <Icons name="search" className="w-16 h-16 mx-auto text-gray-600 mb-4" animated="float" />
                <h3 className="text-xl font-semibold text-white mb-2">Nenhum serviço encontrado</h3>
                <p className="text-gray-400 mb-6">Tente ajustar sua busca.</p>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setSearchQuery('')}
                  leftIcon={<Icons name="rotate-ccw" className="w-4 h-4" />}
                >
                  Limpar busca
                </Button>
              </Card>
            </ScrollReveal>
          )}

          {/* Back Button */}
          <ScrollReveal direction="up" delay={0.5} className="mt-8 text-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/')}
              leftIcon={<Icons name="arrow-left" className="w-5 h-5" />}
            >
              Voltar para Home
            </Button>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
import { useBookingStore } from '../../store/bookingStore';
import { useEffect, useState } from 'react';
import type { Service } from '../../types';
import type { Professional } from '../../types';
import type { Appointment } from '../../types';
import { Button } from '../../components/ui/primitives/Button';
import { Card } from '../../components/ui/primitives/Card';
import { Badge } from '../../components/ui/primitives/Badge';
import { Skeleton } from '../../components/ui/primitives/Skeleton';
import { Icons } from '../../components/ui/Icons';
import { useNavigate } from 'react-router-dom';
import { serviceService, professionalService, appointmentService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import { StaggeredList, StaggeredListItem } from '../../components/ui/motion/StaggeredList';
import { ScrollReveal } from '../../components/ui/motion/ScrollReveal';
import { TextReveal } from '../../components/ui/motion/TextReveal';

// Generate available dates for next 30 days
const generateAvailableDates = () => {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 1; i <= 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

const Step1SelectService = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const { data: services, isLoading } = useQuery({
    queryKey: ['services', 'all'],
    queryFn: () => serviceService.getAll(),
  });

  const handleSelect = (service: Service) => {
    setSelectedService(service);
    useBookingStore.getState().setSelectedService(service);
  };

  // Tech-styled Service Card for Booking
  const ServiceCard = ({ service, isSelected }: { service: Service; isSelected: boolean }) => (
    <Card
      variant="glassmorphism"
      shadow="medium"
      interactive
      padding="lg"
      radius="xl"
      className={`relative overflow-hidden group cursor-pointer transition-all duration-300 flex flex-col h-full ${
        isSelected ? 'ring-2 ring-accent-400 scale-[1.02]' : ''
      }`}
      onClick={() => handleSelect(service)}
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

        {/* Description */}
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

        {/* Badges */}
        <div className="flex items-center justify-center gap-2 flex-shrink-0">
          {service.popular && (
            <Badge variant="warning" size="sm" dot className="bg-accent-400/20 border-accent-400/30 text-accent-300 animate-badge-pulse">
              <Icons name="star" className="w-3 h-3 mr-1" />
              Popular
            </Badge>
          )}
          {isSelected && (
            <Badge variant="success" size="sm" dot className="bg-green-500/20 border-green-500/30 text-green-400">
              Selecionado
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-8">
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Selecione o Serviço
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          Escolha o serviço que deseja agendar
        </TextReveal>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1}>
        {isLoading ? (
          <StaggeredList staggerChildren={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <StaggeredListItem key={i} className="h-full">
                <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="animate-pulse flex flex-col h-full">
                  <Skeleton variant="circular" className="w-12 h-12 mx-auto rounded-full mb-4" />
                  <Skeleton variant="text" className="h-6 w-3/4 mx-auto mb-2" />
                  <Skeleton variant="text" className="h-4 w-1/2 mx-auto mb-2" />
                  <Skeleton variant="text" className="h-4 w-1/3 mx-auto" />
                  <div className="flex-1" />
                  <Skeleton variant="rectangular" className="h-10 w-full rounded" />
                </Card>
              </StaggeredListItem>
            ))}
          </StaggeredList>
        ) : (
          <StaggeredList staggerChildren={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services?.map((service) => (
              <StaggeredListItem key={service.id} className="h-full">
                <ServiceCard
                  service={service}
                  isSelected={selectedService?.id === service.id}
                />
              </StaggeredListItem>
            ))}
          </StaggeredList>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.3} className="flex justify-center mt-8">
        <Button
          variant="gradient"
          size="lg"
          disabled={!selectedService || isLoading}
          leftIcon={selectedService ? <Icons name="arrow-right" className="w-5 h-5" /> : undefined}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(2);
            navigate('/booking/step2');
          }}
        >
          {selectedService ? 'Próximo' : 'Selecione um serviço'}
        </Button>
      </ScrollReveal>
    </div>
  );
};

const Step2SelectProfessional = () => {
  const navigate = useNavigate();
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const { data: professionals, isLoading } = useQuery({
    queryKey: ['professionals', 'with-services'],
    queryFn: () => professionalService.getWithServices(),
  });

  const handleSelect = (professional: Professional) => {
    setSelectedProfessional(professional);
    useBookingStore.getState().setSelectedProfessional(professional);
  };

  // Tech-styled Professional Card for Booking
  const ProfessionalCard = ({ professional, isSelected }: { professional: Professional; isSelected: boolean }) => (
    <Card
      variant="glassmorphism"
      shadow="medium"
      interactive
      padding="lg"
      radius="xl"
      className={`relative overflow-hidden group cursor-pointer transition-all duration-300 flex flex-col h-full ${
        isSelected ? 'ring-2 ring-accent-400 scale-[1.02]' : ''
      }`}
      onClick={() => handleSelect(professional)}
    >
      {/* Tech border glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {/* Top accent line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-accent-400 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Photo with tech ring */}
        <div className="flex justify-center mb-5 relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full rounded-full border border-accent-400/30 animate-pulse-slow" />
            <div className="w-20 h-20 rounded-full border border-accent-400/50 animate-pulse-slow delay-500" />
          </div>
          <div className="w-24 h-24 rounded-full bg-barber-700 flex items-center justify-center overflow-hidden relative z-10">
            {professional.photoUrl ? (
              <img src={professional.photoUrl} alt={professional.name} className="w-full h-full object-cover" />
            ) : (
              <Icons name="user-circle" className="w-12 h-12 text-accent-400" animated="pulse" />
            )}
          </div>
        </div>

        {/* Name with tech underline */}
        <h3 className="text-lg font-semibold text-white text-center mb-2 relative flex-shrink-0">
          {professional.name}
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-accent-400 group-hover:w-3/4 transition-all duration-300" />
        </h3>

        {/* Bio */}
        <p className="text-gray-400 text-sm mb-3 leading-relaxed text-center flex-1">
          {professional.bio}
        </p>

        {/* Specialties */}
        <p className="text-gray-400 text-sm mb-4 text-center flex-shrink-0">
          Especialidades: {professional.specialties?.join(', ') || 'N/A'}
        </p>

        {/* Selected badge */}
        {isSelected && (
          <div className="text-center flex-shrink-0">
            <Badge variant="success" size="sm" dot className="bg-green-500/20 border-green-500/30 text-green-400">
              Selecionado
            </Badge>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-8">
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Selecione o Profissional
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          Escolha o barbeiro que irá realizar o seu corte
        </TextReveal>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1}>
        {isLoading ? (
          <StaggeredList staggerChildren={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <StaggeredListItem key={i} className="h-full">
                <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="animate-pulse flex flex-col h-full">
                  <Skeleton variant="circular" className="w-24 h-24 rounded-full mx-auto mb-4" />
                  <Skeleton variant="text" className="h-6 w-3/4 mx-auto mb-2" />
                  <Skeleton variant="text" className="h-4 w-1/2 mx-auto mb-2" />
                  <Skeleton variant="text" className="h-4 w-1/3 mx-auto" />
                  <div className="flex-1" />
                  <Skeleton variant="rectangular" className="h-10 w-full rounded" />
                </Card>
              </StaggeredListItem>
            ))}
          </StaggeredList>
        ) : (
          <StaggeredList staggerChildren={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {professionals?.map((professional) => (
              <StaggeredListItem key={professional.id} className="h-full">
                <ProfessionalCard
                  professional={professional}
                  isSelected={selectedProfessional?.id === professional.id}
                />
              </StaggeredListItem>
            ))}
          </StaggeredList>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.3} className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          leftIcon={<Icons name="arrow-left" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(1);
            navigate('/booking/step1');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="gradient"
          size="lg"
          disabled={!selectedProfessional || isLoading}
          rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(3);
            navigate('/booking/step3');
          }}
        >
          {selectedProfessional ? 'Próximo' : 'Selecione um profissional'}
        </Button>
      </ScrollReveal>
    </div>
  );
};

const Step3ChooseDate = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const availableDates = generateAvailableDates();

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    useBookingStore.getState().setSelectedDate(date);
  };

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-8">
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Escolha a Data
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          Selecione a data do seu agendamento
        </TextReveal>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1} className="overflow-x-auto pb-4">
        <div className="flex gap-3 min-w-max">
          {availableDates.map((date, index) => {
            const dateObj = new Date(date + 'T00:00:00');
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const weekday = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dateObj.getDay()];
            const isSelected = selectedDate === date;

            return (
              <button
                key={date}
                className={`flex flex-col items-center px-4 py-4 min-w-[80px] rounded-xl transition-all duration-300 ${
                  isSelected
                    ? 'bg-accent-400 text-barber-950 ring-2 ring-accent-400 scale-105'
                    : 'bg-barber-800 text-white hover:bg-barber-700 hover:scale-105'
                }`}
                onClick={() => handleSelectDate(date)}
                style={{ transitionDelay: `${index * 0.02}s` }}
              >
                <span className="text-sm font-semibold">{weekday}</span>
                <span className="text-2xl font-bold">{day}</span>
                <span className="text-xs">{month}</span>
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.2} className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          leftIcon={<Icons name="arrow-left" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(2);
            navigate('/booking/step2');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="gradient"
          size="lg"
          disabled={!selectedDate}
          rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(4);
            navigate('/booking/step4');
          }}
        >
          {selectedDate ? 'Próximo' : 'Selecione a data'}
        </Button>
      </ScrollReveal>
    </div>
  );
};

const Step4SelectTime = () => {
  const navigate = useNavigate();
  const { selectedDate, selectedProfessional } = useBookingStore.getState();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Fetch available slots from API
  const { data: timeSlots, isLoading } = useQuery({
    queryKey: ['slots', selectedProfessional?.id, selectedDate],
    queryFn: () => professionalService.getAvailableSlots(selectedProfessional!.id, selectedDate!),
    enabled: !!selectedProfessional && !!selectedDate,
  });

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    useBookingStore.getState().setSelectedTime(time);
  };

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-8">
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Escolha o Horário
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          Selecione o horário para o seu agendamento
        </TextReveal>
        {selectedDate && (
          <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.15} className="text-gray-400 mt-2">
            Data selecionada: {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')}
          </TextReveal>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1}>
        {isLoading ? (
          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {Array.from({ length: 20 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-12 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {timeSlots?.map((time, index) => (
              <button
                key={time}
                className={`px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  selectedTime === time
                    ? 'bg-accent-400 text-barber-950 ring-2 ring-accent-400 scale-105'
                    : 'bg-barber-800 text-white hover:bg-barber-700 hover:scale-105'
                }`}
                onClick={() => handleSelectTime(time)}
                style={{ transitionDelay: `${index * 0.01}s` }}
              >
                {time}
              </button>
            ))}
          </div>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.2} className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          leftIcon={<Icons name="arrow-left" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(3);
            navigate('/booking/step3');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="gradient"
          size="lg"
          disabled={!selectedTime || isLoading}
          rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(5);
            navigate('/booking/step5');
          }}
        >
          {selectedTime ? 'Próximo' : 'Selecione o horário'}
        </Button>
      </ScrollReveal>
    </div>
  );
};

const Step5ReviewDetails = () => {
  const navigate = useNavigate();
  const { selectedService, selectedProfessional, selectedDate, selectedTime } = useBookingStore.getState();

  const appointment: Appointment | null = selectedService && selectedProfessional && selectedDate && selectedTime
    ? {
        id: 'temp-id',
        service: selectedService,
        professional: selectedProfessional,
        date: selectedDate,
        time: selectedTime,
        status: 'SCHEDULED',
      }
    : null;

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-8">
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Revisar Detalhes
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          Confirme as informações do seu agendamento
        </TextReveal>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1}>
        {appointment && (
          <StaggeredList staggerChildren={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StaggeredListItem>
              <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift flex flex-col h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-center mb-3">
                    <Icons name={selectedService?.icon || 'cut'} className="w-10 h-10 text-accent-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Serviço</h3>
                  <p className="text-gray-300 flex-1">{selectedService?.name}</p>
                  <p className="text-sm text-gray-400 mt-1 font-mono text-accent-400">
                    {selectedService?.durationMinutes} min • R$ {selectedService?.price.toFixed(2).replace('.', ',')}
                  </p>
                </div>
              </Card>
            </StaggeredListItem>
            <StaggeredListItem>
              <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift flex flex-col h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-center mb-3">
                    <div className="w-10 h-10 rounded-full bg-barber-700 flex items-center justify-center overflow-hidden">
                      {selectedProfessional?.photoUrl ? (
                        <img src={selectedProfessional.photoUrl} alt={selectedProfessional.name} className="w-full h-full object-cover" />
                      ) : (
                        <Icons name="user-circle" className="w-5 h-5 text-accent-400" />
                      )}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Profissional</h3>
                  <p className="text-gray-300 flex-1">{selectedProfessional?.name}</p>
                  <p className="text-sm text-gray-400 mt-1">{selectedProfessional?.specialties?.join(', ')}</p>
                </div>
              </Card>
            </StaggeredListItem>
            <StaggeredListItem>
              <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift flex flex-col h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-center mb-3">
                    <Icons name="calendar" className="w-10 h-10 text-accent-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Data</h3>
                  <p className="text-gray-300 flex-1">
                    {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                </div>
              </Card>
            </StaggeredListItem>
            <StaggeredListItem>
              <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift flex flex-col h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-center mb-3">
                    <Icons name="clock" className="w-10 h-10 text-accent-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Horário</h3>
                  <p className="text-gray-300 text-2xl font-bold flex-1 flex items-end">{selectedTime}</p>
                </div>
              </Card>
            </StaggeredListItem>
          </StaggeredList>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.2} className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          leftIcon={<Icons name="arrow-left" className="w-5 h-5" />}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(4);
            navigate('/booking/step4');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="gradient"
          size="lg"
          disabled={!appointment}
          rightIcon={<Icons name="check-circle" className="w-5 h-5" />}
          onClick={() => {
            if (appointment) {
              useBookingStore.getState().setAppointment(appointment);
            }
            useBookingStore.getState().setCurrentStep(6);
            navigate('/booking/step6');
          }}
        >
          Confirmar
        </Button>
      </ScrollReveal>
    </div>
  );
};

const Step6Confirmation = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { appointment, selectedService, selectedProfessional, selectedDate, selectedTime } = useBookingStore.getState();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mutation to create appointment
  const createAppointmentMutation = useMutation({
    mutationFn: (data: any) => appointmentService.create(data),
    onSuccess: (createdAppointment) => {
      useBookingStore.getState().setAppointment(createdAppointment);
      setIsCreating(false);
    },
    onError: (err: any) => {
      setError(err.response?.data?.error || 'Erro ao criar agendamento');
      setIsCreating(false);
    },
  });

  // Trigger appointment creation when entering step 6
  useEffect(() => {
    if (!appointment && user && selectedService && selectedProfessional && selectedDate && selectedTime) {
      setIsCreating(true);
      createAppointmentMutation.mutate({
        clientId: user.id,
        professionalId: selectedProfessional.id,
        serviceId: selectedService.id,
        date: selectedDate,
        time: selectedTime,
      });
    }
  }, [appointment, user, selectedService, selectedProfessional, selectedDate, selectedTime, createAppointmentMutation]);

  // If we have a created appointment from the mutation, show it
  const displayAppointment = appointment;

  return (
    <div className="space-y-6">
      <ScrollReveal direction="up" className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-6 bg-accent-400/10 rounded-full flex items-center justify-center">
          <Icons name="check-circle" className="w-12 h-12 text-accent-400" animated={isCreating ? 'spin' : 'pulse'} />
        </div>
        <TextReveal as="h2" split="words" staggerChildren={0.05} className="text-3xl font-bold text-white">
          Confirmação
        </TextReveal>
        <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-lg text-gray-300 mt-2">
          {isCreating ? 'Criando seu agendamento...' : 'Seu agendamento foi confirmado com sucesso!'}
        </TextReveal>
        {error && (
          <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-center justify-center gap-2" role="alert">
            <Icons name="alert-circle" className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1}>
        {displayAppointment && (
          <Card variant="glassmorphism" shadow="heavy" padding="xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Detalhes do Agendamento</h2>
            <StaggeredList staggerChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StaggeredListItem>
                <div className="text-center">
                  <p className="text-gray-400 text-sm">Serviço</p>
                  <p className="text-xl font-bold text-white mt-1">{displayAppointment.service?.name}</p>
                </div>
              </StaggeredListItem>
              <StaggeredListItem>
                <div className="text-center">
                  <p className="text-gray-400 text-sm">Profissional</p>
                  <p className="text-xl font-bold text-white mt-1">{displayAppointment.professional?.name}</p>
                </div>
              </StaggeredListItem>
              <StaggeredListItem>
                <div className="text-center">
                  <p className="text-gray-400 text-sm">Data</p>
                  <p className="text-xl font-bold text-white mt-1">
                    {new Date(displayAppointment.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </StaggeredListItem>
              <StaggeredListItem>
                <div className="text-center">
                  <p className="text-gray-400 text-sm">Horário</p>
                  <p className="text-xl font-bold text-white mt-1">{displayAppointment.time}</p>
                </div>
              </StaggeredListItem>
            </StaggeredList>
          </Card>
        )}
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.2} className="flex justify-center gap-4">
        {!isCreating && displayAppointment && (
          <>
            <Button
              variant="gradient"
              size="lg"
              rightIcon={<Icons name="arrow-right" className="w-5 h-5" />}
              onClick={() => {
                useBookingStore.getState().setIsReviewing(true);
                useBookingStore.getState().resetBooking();
                navigate('/');
              }}
            >
              Finalizar
            </Button>
            <Button
              variant="outline"
              size="lg"
              leftIcon={<Icons name="rotate-ccw" className="w-5 h-5" />}
              onClick={() => {
                useBookingStore.getState().setCurrentStep(1);
                navigate('/booking/step1');
              }}
            >
              Editar
            </Button>
          </>
        )}
        {isCreating && (
          <Button variant="gradient" size="lg" disabled loading loadingPosition="left" leftIcon={<Icons name="loader" className="w-5 h-5" animated="spin" />}>
            Criando...
          </Button>
        )}
      </ScrollReveal>
    </div>
  );
};

// Main BookingWizard component
export const BookingWizard = () => {
  const { currentStep, isReviewing } = useBookingStore.getState();
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (isReviewing) {
      setShowConfirmation(true);
    }
  }, [isReviewing]);

  if (showConfirmation) {
    return <Step6Confirmation />;
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1SelectService />;
      case 2:
        return <Step2SelectProfessional />;
      case 3:
        return <Step3ChooseDate />;
      case 4:
        return <Step4SelectTime />;
      case 5:
        return <Step5ReviewDetails />;
      case 6:
        return <Step6Confirmation />;
      default:
        return <Step1SelectService />;
    }
  };

  return (
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <ScrollReveal direction="up" className="mb-8">
          <TextReveal as="h1" split="words" staggerChildren={0.05} className="text-4xl font-bold mb-4">
            Agende seu Corte
          </TextReveal>
          <TextReveal as="p" split="words" staggerChildren={0.03} delayChildren={0.1} className="text-xl text-gray-300">
            Agende seu corte com o melhor da cidade
          </TextReveal>
        </ScrollReveal>

        {/* Progress indicator */}
        <ScrollReveal direction="up" delay={0.1} className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                    step <= currentStep
                      ? 'bg-accent-400 text-barber-950 ring-2 ring-accent-400/50'
                      : 'bg-barber-800 text-gray-400'
                  }`}
                >
                  {step}
                </div>
                {step < 6 && (
                  <div
                    className={`w-16 h-1 mx-2 transition-all duration-500 ${
                      step < currentStep ? 'bg-accent-400' : 'bg-barber-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-400">
            <span>Serviço</span>
            <span>Profissional</span>
            <span>Data</span>
            <span>Horário</span>
            <span>Revisão</span>
            <span>Confirmação</span>
          </div>
        </ScrollReveal>

        {renderStep()}
      </div>
    </div>
  );
};

export default BookingWizard;
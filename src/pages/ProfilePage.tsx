import { useBookingStore } from '../store/bookingStore';
import { useState, useEffect } from 'react';
import { Card } from '../components/ui/primitives/Card';
import { Icons } from '../components/ui/Icons';
import { Button } from '../components/ui/primitives/Button';
import { Avatar } from '../components/ui/primitives/Avatar';
import { Badge } from '../components/ui/primitives/Badge';
import { Skeleton } from '../components/ui/primitives/Skeleton';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../services';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { ScrollReveal } from '../components/ui/motion/ScrollReveal';
import { StaggeredList, StaggeredListItem } from '../components/ui/motion/StaggeredList';
import { TextReveal } from '../components/ui/motion/TextReveal';
import { Separator } from '../components/ui/primitives/Separator';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { selectedProfessional, appointment } = useBookingStore.getState();
  const [appointments, setAppointments] = useState<any[]>([]);

  // Fetch user's appointments
  const { data: userAppointments, isLoading } = useQuery({
    queryKey: ['appointments', 'client', user?.id],
    queryFn: () => appointmentService.getByClient(user!.id),
    enabled: isAuthenticated && !!user,
  });

  // Sync appointments to local state
  useEffect(() => {
    if (userAppointments) {
      setAppointments(userAppointments);
    }
  }, [userAppointments]);

  // Determine next appointment from booking store or user appointments
  const nextAppointmentData = appointment ||
    appointments.find(a => a.status === 'CONFIRMED' || a.status === 'SCHEDULED');

  const statusColors = {
    CONFIRMED: 'success',
    SCHEDULED: 'warning',
    COMPLETED: 'info',
    CANCELLED: 'error',
  } as const;

  const statusLabels = {
    CONFIRMED: 'Confirmado',
    SCHEDULED: 'Agendado',
    COMPLETED: 'Concluído',
    CANCELLED: 'Cancelado',
  } as const;

  // Tech-styled Appointment Card
  const AppointmentCard = ({ appt }: { appt: any }) => (
    <Card
      variant="glassmorphism"
      shadow="light"
      interactive
      padding="lg"
      radius="xl"
      className="relative overflow-hidden group flex flex-col h-full"
      onClick={() => navigate('/appointment/' + appt.id)}
    >
      {/* Tech border glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {/* Top accent line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-accent-400 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4 flex-1">
          <div className="flex-1">
            <p className="text-gray-400 text-sm">Serviço</p>
            <p className="text-lg font-bold text-white">{appt.service?.name || 'Serviço'}</p>
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-gray-400 text-sm">Data</p>
            <p className="text-lg font-bold text-white">
              {new Date(appt.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })}
            </p>
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-gray-400 text-sm">Horário</p>
            <p className="text-lg font-bold text-white">{appt.time}</p>
          </div>
          <div className="flex-1 text-center md:text-right">
            <p className="text-gray-400 text-sm">Status</p>
            <Badge
              variant={statusColors[appt.status as keyof typeof statusColors] || 'default'}
              size="sm"
              dot
              className="mx-auto md:mx-0"
            >
              {statusLabels[appt.status as keyof typeof statusLabels] || appt.status}
            </Badge>
          </div>
        </div>
        <div className="flex justify-end flex-shrink-0 pt-4 border-t border-white/5">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              navigate('/booking');
            }}
            leftIcon={<Icons name="calendar-plus" className="w-4 h-4" />}
          >
            Agendar Novo
          </Button>
        </div>
      </div>
    </Card>
  );

  const AppointmentSkeleton = () => (
    <Card variant="glassmorphism" shadow="light" padding="lg" radius="xl" className="animate-pulse flex flex-col h-full">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 flex-1">
        <div className="flex-1">
          <Skeleton className="w-1/3 h-4 rounded mb-2" variant="text" />
          <Skeleton className="w-3/4 h-6 rounded" variant="text" />
        </div>
        <div className="flex-1 text-center">
          <Skeleton className="w-1/3 h-4 rounded mx-auto mb-2" variant="text" />
          <Skeleton className="w-full h-6 rounded mx-auto" variant="text" />
        </div>
        <div className="flex-1 text-center">
          <Skeleton className="w-1/3 h-4 rounded mx-auto mb-2" variant="text" />
          <Skeleton className="w-1/2 h-6 rounded mx-auto" variant="text" />
        </div>
        <div className="flex-1 text-center">
          <Skeleton className="w-1/3 h-4 rounded mx-auto mb-2" variant="text" />
          <Skeleton className="w-1/2 h-6 rounded mx-auto" variant="text" />
        </div>
      </div>
      <div className="flex justify-end flex-shrink-0 pt-4 border-t border-white/5">
        <Skeleton className="w-32 h-10 rounded" variant="rectangular" />
      </div>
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
              className="text-4xl font-bold mb-4 gradient-text"
            >
              Área Pessoal
            </TextReveal>
            <TextReveal
              as="p"
              split="words"
              staggerChildren={0.03}
              delayChildren={0.2}
              className="text-lg mb-6 text-gray-300"
            >
              Gerencie seu perfil, agendamentos e histórico de atendimentos.
            </TextReveal>
          </ScrollReveal>

          {/* Profile Info */}
          <ScrollReveal direction="up" delay={0.1} className="mb-8">
            <Card variant="glassmorphism" shadow="heavy" padding="lg" radius="xl">
              <ScrollReveal direction="left" delay={0.1}>
                <TextReveal
                  as="h2"
                  split="words"
                  staggerChildren={0.05}
                  className="text-2xl font-bold mb-4"
                >
                  Seu Perfil
                </TextReveal>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.2}>
                <div className="flex items-center mb-6 gap-4">
                  <Avatar
                    src={user?.avatarUrl}
                    alt={user?.name || selectedProfessional?.name || 'Cliente NOIR'}
                    size="xl"
                    status="online"
                    statusPosition="bottom-right"
                  />
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {user?.name || selectedProfessional?.name || 'Cliente NOIR'}
                    </h3>
                    <p className="text-gray-400 capitalize">
                      {user?.role?.toLowerCase() || selectedProfessional?.role || 'Membro Premium'}
                    </p>
                    <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.3}>
                <Separator className="my-4" />
              </ScrollReveal>

              <ScrollReveal direction="right" delay={0.35}>
                <div className="mt-4">
                  <h4 className="text-lg font-semibold mb-4">Próximo Agendamento</h4>
                  {nextAppointmentData ? (
                    <StaggeredList
                      staggerChildren={0.08}
                      itemVariant="scale"
                      as="div"
                      className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      <StaggeredListItem>
                        <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift">
                          <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <div className="relative z-10">
                            <p className="text-gray-400 text-sm">Serviço</p>
                            <p className="text-lg font-bold text-white mt-1">{nextAppointmentData.service.name}</p>
                          </div>
                        </Card>
                      </StaggeredListItem>
                      <StaggeredListItem>
                        <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift">
                          <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <div className="relative z-10">
                            <p className="text-gray-400 text-sm">Data</p>
                            <p className="text-lg font-bold text-white mt-1">
                              {new Date(nextAppointmentData.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short',
                              })}
                            </p>
                          </div>
                        </Card>
                      </StaggeredListItem>
                      <StaggeredListItem>
                        <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="relative overflow-hidden group hover-lift">
                          <div className="absolute inset-0 bg-gradient-to-br from-accent-400/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <div className="relative z-10">
                            <p className="text-gray-400 text-sm">Horário</p>
                            <p className="text-lg font-bold text-white mt-1">{nextAppointmentData.time}</p>
                          </div>
                        </Card>
                      </StaggeredListItem>
                    </StaggeredList>
                  ) : (
                    <div className="text-center py-8">
                      <Icons name="calendar-x" className="w-12 h-12 mx-auto text-gray-600 mb-4" animated="float" />
                      <p className="text-gray-400 mb-4">Nenhum agendamento futuro.</p>
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => navigate('/booking')}
                        leftIcon={<Icons name="calendar-plus" className="w-5 h-5" />}
                      >
                        Agendar Agora
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            </Card>
          </ScrollReveal>

          {/* Appointments */}
          <ScrollReveal direction="up" delay={0.2} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <TextReveal
                as="h2"
                split="words"
                staggerChildren={0.05}
                className="text-2xl font-bold"
              >
                Meus Agendamentos
              </TextReveal>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/booking')}
                leftIcon={<Icons name="plus" className="w-4 h-4" />}
              >
                Novo
              </Button>
            </div>

            {isLoading ? (
              <StaggeredList
                staggerChildren={0.08}
                itemVariant="scale"
                as="div"
                className="space-y-4"
              >
                {Array.from({ length: 3 }).map((_, i) => (
                  <StaggeredListItem key={i}>
                    <AppointmentSkeleton />
                  </StaggeredListItem>
                ))}
              </StaggeredList>
            ) : appointments.length === 0 ? (
              <ScrollReveal direction="up" delay={0.3}>
                <Card variant="glassmorphism" shadow="light" padding="xl" radius="xl" className="text-center">
                  <Icons name="calendar-x" className="w-16 h-16 mx-auto text-gray-600 mb-4" animated="float" />
                  <h3 className="text-xl font-semibold text-white mb-2">Nenhum agendamento</h3>
                  <p className="text-gray-400 mb-6">Você não tem agendamentos no momento.</p>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/booking')}
                    leftIcon={<Icons name="calendar-plus" className="w-5 h-5" />}
                  >
                    Agendar Primeiro Corte
                  </Button>
                </Card>
              </ScrollReveal>
            ) : (
              <StaggeredList
                staggerChildren={0.08}
                itemVariant="slideRight"
                as="div"
                className="space-y-4"
              >
                {appointments.map((appt) => (
                  <StaggeredListItem key={appt.id} className="h-full">
                    <AppointmentCard appt={appt} />
                  </StaggeredListItem>
                ))}
              </StaggeredList>
            )}
          </ScrollReveal>

          {/* Manage Appointments */}
          <ScrollReveal direction="up" delay={0.3} className="mt-8">
            <Card variant="glassmorphism" shadow="medium" padding="lg" radius="xl" className="text-center">
              <TextReveal
                as="h2"
                split="words"
                staggerChildren={0.05}
                className="text-2xl font-bold mb-4"
              >
                Gerenciar Agendamentos
              </TextReveal>
              <TextReveal
                as="p"
                split="words"
                staggerChildren={0.03}
                delayChildren={0.2}
                className="text-lg mb-4 text-gray-300"
              >
                Você pode cancelar ou reagendar seus agendamentos conforme a política da barbearia.
              </TextReveal>
              <ScrollReveal direction="up" delay={0.4}>
                <div className="flex justify-center gap-4">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/booking')}
                    leftIcon={<Icons name="calendar-plus" className="w-5 h-5" />}
                  >
                    Agendar Novo
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate('/')}
                    leftIcon={<Icons name="home" className="w-5 h-5" />}
                  >
                    Voltar ao Início
                  </Button>
                </div>
              </ScrollReveal>
            </Card>
          </ScrollReveal>

          <footer className="mt-24 text-center text-gray-400 text-sm border-t border-white/10 pt-8">
            © 2026 NOIR BARBER SHOP
          </footer>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
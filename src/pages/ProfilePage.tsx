import { useBookingStore } from '../store/bookingStore';
import { MOCK_APPOINTMENTS } from '../data/mockData';
import { useState, useEffect } from 'react';
import { Card } from '../components/ui';
import { Icons } from '../components/ui/Icons';
import { Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { selectedProfessional, appointment } = useBookingStore.getState();
  const [appointments, setAppointments] = useState<any[]>([]);

  // Set mock appointments for demonstration
  useEffect(() => {
    setAppointments(MOCK_APPOINTMENTS);
  }, []);

  // Determine next appointment from booking store or mock
  const nextAppointmentData = appointment || MOCK_APPOINTMENTS.find(a => a.status === 'CONFIRMED' || a.status === 'SCHEDULED');

  return (
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-4">Área Pessoal</h1>
          <p className="text-lg mb-6 text-gray-300">
            Gerencie seu perfil, agendamentos e histórico de atendimentos.
          </p>
        </div>

        {/* Profile Info */}
        <div className="mb-8 animate-slide-up">
          <Card variant="glassmorphism" shadow="heavy" className="p-6">
            <h2 className="text-2xl font-bold mb-4">Seu Perfil</h2>
            <div className="flex items-center mb-6">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-barber-700 flex items-center justify-center">
                <Icons name="user" className="w-12 h-12 text-accent-400" />
              </div>
              <div className="ml-4">
                <h3 className="text-xl font-semibold">{selectedProfessional?.name || 'Cliente NOIR'}</h3>
                <p className="text-gray-400">{selectedProfessional?.role || 'Membro Premium'}</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
              <h4 className="text-lg font-semibold mb-4">Próximo Agendamento</h4>
              {nextAppointmentData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">Serviço</p>
                    <p className="text-xl font-bold text-white">{nextAppointmentData.service.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Data</p>
                    <p className="text-xl font-bold text-white">
                      {new Date(nextAppointmentData.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Horário</p>
                    <p className="text-xl font-bold text-white">{nextAppointmentData.time}</p>
                  </div>
                </div>
              )}
              {!nextAppointmentData && (
                <p className="text-gray-400">Nenhum agendamento futuro. <Button variant="ghost" size="sm" onClick={() => navigate('/booking')}>Agendar agora</Button></p>
              )}
            </div>
          </Card>
        </div>

        {/* Agendamentos */}
        <div className="mb-8 animate-slide-up">
          <h2 className="text-2xl font-bold mb-4">Meus Agendamentos</h2>
          {appointments.length === 0 ? (
            <Card variant="glassmorphism" shadow="light" className="p-12 text-center">
              <Icons name="calendar-x" className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-lg text-gray-300 mb-4">Você não tem agendamentos no momento.</p>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/booking')}
              >
                Agendar Primeiro Corte
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt) => (
                <Card
                  key={appt.id}
                  variant="glassmorphism"
                  shadow="light"
                  className="cursor-pointer hover:shadow-glass-medium transition-all duration-300"
                  onClick={() => navigate('/appointment/' + appt.id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <p className="text-gray-400 text-sm">Serviço</p>
                      <p className="text-xl font-bold text-white">{appt.service.name}</p>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <p className="text-gray-400 text-sm">Data</p>
                      <p className="text-xl font-bold text-white">
                        {new Date(appt.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <p className="text-gray-400 text-sm">Horário</p>
                      <p className="text-xl font-bold text-white">{appt.time}</p>
                    </div>
                    <div className="flex-1 text-center md:text-right">
                      <p className="text-gray-400 text-sm">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                        appt.status === 'CONFIRMED' ? 'bg-green-500/20 text-green-400' :
                        appt.status === 'SCHEDULED' ? 'bg-yellow-500/20 text-yellow-400' :
                        appt.status === 'COMPLETED' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {appt.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/booking');
                      }}
                    >
                      Agendar Novo
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Cancel/Reschedule Options */}
        <div className="mt-8 animate-fade-in">
          <Card variant="glassmorphism" shadow="medium" className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Gerenciar Agendamentos</h2>
            <p className="text-lg mb-4 text-gray-300">
              Você pode cancelar ou reagendar seus agendamentos conforme a política da barbearia.
            </p>
            <div className="flex justify-center gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/booking')}
              >
                Agendar Novo
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => navigate('/')}
              >
                Voltar ao Início
              </Button>
            </div>
          </Card>
        </div>

        <footer className="mt-24 text-center text-gray-400 text-sm border-t border-white/10 pt-8">
          © 2026 NOIR BARBER SHOP
        </footer>
      </div>
    </div>
  );
};

export default ProfilePage;
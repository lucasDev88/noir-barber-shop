import { useBookingStore } from '../store/bookingStore';
import { useState, useEffect } from 'react';
import { Button } from '../components/ui';
import { Card } from '../components/ui';
import { Icons } from '../components/ui/Icons';
import { useNavigate } from 'react-router-dom';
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
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="mb-16 animate-fade-in">
          <div className="text-center py-16 md:py-24">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">NOIR BARBER SHOP</h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-300 max-w-2xl mx-auto">
              O futuro da barbearia chegou. Experiência premium, tecnologia avançada e um toque de sofisticação.
            </p>
            <div className="flex justify-center gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/booking')}
              >
                Agendar Agora
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/services')}
              >
                Ver Serviços
              </Button>
            </div>
          </div>
        </div>

        {/* Services Highlight */}
        <div className="mb-16 animate-slide-up">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Nossos Serviços</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/services')}>
              Ver todos
            </Button>
          </div>
          <p className="text-lg mb-6 text-gray-300">
            Selecione o serviço que melhor combina com seu estilo e agende com facilidade.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.slice(0, 6).map((service) => (
              <Card
                key={service.id}
                variant="glassmorphism"
                shadow="medium"
                className="cursor-pointer hover:shadow-glass-heavy transition-all duration-300"
                onClick={() => {
                  setSelectedServiceStore(service);
                  navigate('/booking');
                }}
              >
                <div className="flex justify-center mb-4">
                  <Icons name={service.icon} className="w-12 h-12 text-accent-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">{service.name}</h3>
                <p className="text-gray-300 text-sm mt-2">
                  {service.description}
                </p>
                <p className="text-gray-400 text-sm">
                  R$ {service.price.toFixed(2).replace('.', ',')} • {service.durationMinutes} min
                </p>
                {service.popular && (
                  <span className="inline-block mt-3 bg-accent-400 text-white text-xs px-2 py-1 rounded">
                    Popular
                  </span>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Next Appointment */}
        <div className="mb-16 animate-slide-up">
          <h2 className="text-3xl font-bold mb-4">Próximo Agendamento</h2>
          {upcomingAppointment ? (
            <Card variant="glassmorphism" shadow="heavy" className="p-6">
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
              <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
                <span className="text-green-400 font-semibold">
                  {upcomingAppointment.status === 'CONFIRMED' ? '✓ Confirmado' :
                   upcomingAppointment.status === 'SCHEDULED' ? '⏳ Agendado' :
                   upcomingAppointment.status}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/profile')}
                >
                  Ver detalhes
                </Button>
              </div>
            </Card>
          ) : (
            <Card variant="glassmorphism" shadow="light" className="p-12 text-center">
              <Icons name="calendar" className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-lg text-gray-300 mb-4">Nenhum agendamento futuro</p>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/booking')}
              >
                Agendar Agora
              </Button>
            </Card>
          )}
        </div>

        {/* Information Section */}
        <div className="mb-16 animate-slide-up">
          <h2 className="text-3xl font-bold mb-4">Sobre a NOIR</h2>
          <p className="text-lg mb-6 text-gray-300">
            A NOIR BARBER SHOP é mais do que uma barbearia - é uma experiência. Com design futurista, atendimento personalizado e tecnologia de ponta, oferecemos serviços de alta qualidade em um ambiente exclusivo.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[
              { icon: 'scissors', title: 'Cortes Premium', desc: 'Técnicas modernas e clássicas' },
              { icon: 'sparkles', title: 'Barba & Estilo', desc: 'Modelagem com produtos de alta qualidade' },
              { icon: 'star', title: 'Experiência VIP', desc: 'Ambiente exclusivo e atendimento personalizado' },
            ].map((item) => (
              <Card key={item.title} variant="glassmorphism" shadow="medium" className="text-center">
                <Icons name={item.icon} className="w-10 h-10 mx-auto text-accent-400 mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </Card>
            ))}
          </div>
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/about')}
            >
              Conheça Nossa História
            </Button>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-24 text-center text-gray-400 text-sm border-t border-white/10 pt-8">
          © 2026 NOIR BARBER SHOP. Todos os direitos reservados.
        </footer>
      </div>
    </div>
  );
};

export default HomePage;
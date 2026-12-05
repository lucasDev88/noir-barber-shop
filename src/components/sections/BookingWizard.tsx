import { useBookingStore } from '../../store/bookingStore';
import { useEffect, useState } from 'react';
import type { Service } from '../../types';
import { SERVICES } from '../../data/mockData';
import type { Professional } from '../../types';
import { PROFESSIONALS } from '../../data/mockData';
import type { Appointment } from '../../types';
import { Button } from '../../components/ui';
import { Card } from '../../components/ui';
import { Icons } from '../../components/ui/Icons';
import { useNavigate } from 'react-router-dom';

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

// Generate available time slots
const generateTimeSlots = () => {
  const slots: string[] = [];
  for (let hour = 9; hour <= 19; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    slots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  return slots;
};

const Step1SelectService = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const handleSelect = (service: Service) => {
    setSelectedService(service);
    useBookingStore.getState().setSelectedService(service);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-white">Selecione o Serviço</h2>
        <p className="text-lg text-gray-300 mb-6">
          Escolha o serviço que deseja agendar
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service) => (
          <Card
            key={service.id}
            variant="glassmorphism"
            shadow="medium"
            className={`cursor-pointer transition-all duration-300 ${
              selectedService?.id === service.id ? 'ring-2 ring-accent-400 scale-[1.02]' : ''
            }`}
            onClick={() => handleSelect(service)}
          >
            <div className="flex justify-center mb-4">
              <Icons name={service.icon} className="w-12 h-12 text-accent-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">{service.name}</h3>
            <p className="text-gray-300 text-sm mt-2">
              {service.description}
            </p>
            <p className="text-gray-400 text-sm mt-2">
              {service.durationMinutes} min • R$ {service.price.toFixed(2).replace('.', ',')}
            </p>
            {service.popular && (
              <span className="inline-block mt-3 bg-accent-400 text-white text-xs px-2 py-1 rounded">
                Popular
              </span>
            )}
            {selectedService?.id === service.id && (
              <div className="mt-3">
                <span className="inline-block bg-accent-400 text-white text-xs px-2 py-1 rounded">
                  Selecionado
                </span>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="flex justify-center mt-8">
        <Button
          variant="primary"
          size="lg"
          disabled={!selectedService}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(2);
            navigate('/booking/step2');
          }}
        >
          {selectedService ? 'Próximo' : 'Selecione um serviço'}
        </Button>
      </div>
    </div>
  );
};

const Step2SelectProfessional = () => {
  const navigate = useNavigate();
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);

  const handleSelect = (professional: Professional) => {
    setSelectedProfessional(professional);
    useBookingStore.getState().setSelectedProfessional(professional);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-white">Selecione o Profissional</h2>
        <p className="text-lg text-gray-300 mb-6">
          Escolha o barbeiro que irá realizar o seu corte
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROFESSIONALS.map((professional) => (
          <Card
            key={professional.id}
            variant="glassmorphism"
            shadow="medium"
            className={`cursor-pointer transition-all duration-300 ${
              selectedProfessional?.id === professional.id ? 'ring-2 ring-accent-400 scale-[1.02]' : ''
            }`}
            onClick={() => handleSelect(professional)}
          >
            <div className="flex justify-center mb-4">
              <div className="w-24 h-24 rounded-full bg-barber-700 flex items-center justify-center overflow-hidden">
                <Icons name="user" className="w-12 h-12 text-accent-400" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white text-center">{professional.name}</h3>
            <p className="text-gray-300 text-sm mt-2 text-center">
              {professional.bio}
            </p>
            <p className="text-gray-400 text-sm mt-2 text-center">
              Especialidades: {professional.specialties.join(', ')}
            </p>
            {selectedProfessional?.id === professional.id && (
              <div className="mt-3 text-center">
                <span className="inline-block bg-accent-400 text-white text-xs px-2 py-1 rounded">
                  Selecionado
                </span>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            useBookingStore.getState().setCurrentStep(1);
            navigate('/booking/step1');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="primary"
          size="lg"
          disabled={!selectedProfessional}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(3);
            navigate('/booking/step3');
          }}
        >
          {selectedProfessional ? 'Próximo' : 'Selecione um profissional'}
        </Button>
      </div>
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
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-white">Escolha a Data</h2>
        <p className="text-lg text-gray-300 mb-6">
          Selecione a data do seu agendamento
        </p>
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3 min-w-max">
          {availableDates.map((date) => {
            const dateObj = new Date(date + 'T00:00:00');
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const weekday = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dateObj.getDay()];

            return (
              <button
                key={date}
                className={`flex flex-col items-center px-4 py-4 min-w-[80px] rounded-xl transition-all duration-300 ${
                  selectedDate === date
                    ? 'bg-accent-400 text-barber-950 ring-2 ring-accent-400'
                    : 'bg-barber-800 text-white hover:bg-barber-700'
                }`}
                onClick={() => handleSelectDate(date)}
              >
                <span className="text-sm font-semibold">{weekday}</span>
                <span className="text-2xl font-bold">{day}</span>
                <span className="text-xs">{month}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            useBookingStore.getState().setCurrentStep(2);
            navigate('/booking/step2');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="primary"
          size="lg"
          disabled={!selectedDate}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(4);
            navigate('/booking/step4');
          }}
        >
          {selectedDate ? 'Próximo' : 'Selecione a data'}
        </Button>
      </div>
    </div>
  );
};

const Step4SelectTime = () => {
  const navigate = useNavigate();
  const { selectedDate } = useBookingStore.getState();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const timeSlots = generateTimeSlots();

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    useBookingStore.getState().setSelectedTime(time);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-white">Escolha o Horário</h2>
        <p className="text-lg text-gray-300 mb-6">
          Selecione o horário para o seu agendamento
        </p>
        {selectedDate && (
          <p className="text-gray-400 mt-2">
            Data selecionada: {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')}
          </p>
        )}
      </div>

      <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {timeSlots.map((time) => (
          <button
            key={time}
            className={`px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
              selectedTime === time
                ? 'bg-accent-400 text-barber-950 ring-2 ring-accent-400'
                : 'bg-barber-800 text-white hover:bg-barber-700'
            }`}
            onClick={() => handleSelectTime(time)}
          >
            {time}
          </button>
        ))}
      </div>

      <div className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            useBookingStore.getState().setCurrentStep(3);
            navigate('/booking/step3');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="primary"
          size="lg"
          disabled={!selectedTime}
          onClick={() => {
            useBookingStore.getState().setCurrentStep(5);
            navigate('/booking/step5');
          }}
        >
          {selectedTime ? 'Próximo' : 'Selecione o horário'}
        </Button>
      </div>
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
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-white">Revisar Detalhes</h2>
        <p className="text-lg text-gray-300 mb-6">
          Confirme as informações do seu agendamento
        </p>
      </div>

      {appointment && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card variant="glassmorphism" shadow="light">
            <h3 className="text-xl font-semibold text-white mb-2">Serviço</h3>
            <p className="text-gray-300">{selectedService?.name}</p>
            <p className="text-sm text-gray-400 mt-1">
              {selectedService?.durationMinutes} min • R$ {selectedService?.price.toFixed(2).replace('.', ',')}
            </p>
          </Card>

          <Card variant="glassmorphism" shadow="light">
            <h3 className="text-xl font-semibold text-white mb-2">Profissional</h3>
            <p className="text-gray-300">{selectedProfessional?.name}</p>
            <p className="text-sm text-gray-400 mt-1">
              {selectedProfessional?.specialties.join(', ')}
            </p>
          </Card>

          <Card variant="glassmorphism" shadow="light">
            <h3 className="text-xl font-semibold text-white mb-2">Data</h3>
            <p className="text-gray-300">
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </Card>

          <Card variant="glassmorphism" shadow="light">
            <h3 className="text-xl font-semibold text-white mb-2">Horário</h3>
            <p className="text-gray-300 text-2xl font-bold">{selectedTime}</p>
          </Card>
        </div>
      )}

      <div className="flex justify-center mt-8 gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            useBookingStore.getState().setCurrentStep(4);
            navigate('/booking/step4');
          }}
        >
          Voltar
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            if (appointment) {
              useBookingStore.getState().setAppointment(appointment);
            }
            useBookingStore.getState().setCurrentStep(6);
            navigate('/booking/step6');
          }}
          disabled={!appointment}
        >
          Confirmar
        </Button>
      </div>
    </div>
  );
};

const Step6Confirmation = () => {
  const navigate = useNavigate();
  const { appointment } = useBookingStore.getState();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-6 bg-accent-400/10 rounded-full flex items-center justify-center">
          <Icons name="check-circle" className="w-12 h-12 text-accent-400" />
        </div>
        <h2 className="text-3xl font-bold text-white">Confirmação</h2>
        <p className="text-lg text-gray-300 mb-6">
          Seu agendamento foi confirmado com sucesso!
        </p>
      </div>

      {appointment && (
        <Card variant="glassmorphism" shadow="heavy" className="p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Detalhes do Agendamento</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="text-center">
              <p className="text-gray-400 text-sm">Serviço</p>
              <p className="text-xl font-bold text-white mt-1">{appointment.service?.name}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Profissional</p>
              <p className="text-xl font-bold text-white mt-1">{appointment.professional?.name}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Data</p>
              <p className="text-xl font-bold text-white mt-1">
                {new Date(appointment.date + 'T00:00:00').toLocaleDateString('pt-BR')}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Horário</p>
              <p className="text-xl font-bold text-white mt-1">{appointment.time}</p>
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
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
              onClick={() => {
                useBookingStore.getState().setCurrentStep(1);
                navigate('/booking/step1');
              }}
            >
              Editar
            </Button>
          </div>
        </Card>
      )}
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Agende seu Corte</h1>
          <p className="text-xl text-gray-300">
            Agende seu corte com o melhor da cidade
          </p>
        </div>

        {/* Progress indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                    step <= currentStep
                      ? 'bg-accent-400 text-barber-950'
                      : 'bg-barber-800 text-gray-400'
                  }`}
                >
                  {step}
                </div>
                {step < 6 && (
                  <div
                    className={`w-16 h-1 mx-2 transition-all duration-300 ${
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
        </div>

        {renderStep()}
      </div>
    </div>
  );
};

export default BookingWizard;
import { useBookingStore } from '../store/bookingStore';
import { useState } from 'react';
import type { Service } from '../types';
import { SERVICES } from '../data/mockData';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui';
import { Icons } from '../components/ui/Icons';
import { Button } from '../components/ui';

const ServicesPage = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const setSelectedServiceStore = useBookingStore((state) => state.setSelectedService);

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setSelectedServiceStore(service);
    navigate('/booking');
  };

  return (
    <div className="min-h-screen bg-barber-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-6">Nossos Serviços</h1>
          <p className="text-xl mb-8 text-gray-300">
            Explore nossa seleção de cortes, barbas e tratamentos premium.
          </p>
        </div>

        <div className="mb-8 animate-slide-up">
          <h2 className="text-3xl font-bold mb-6">Serviços Populares</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => (
              <Card
                key={service.id}
                variant="glassmorphism"
                shadow="medium"
                className={`cursor-pointer transition-all duration-300 ${
                  selectedService?.id === service.id ? 'ring-2 ring-accent-400' : ''
                }`}
                onClick={() => handleSelectService(service)}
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
              </Card>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center animate-fade-in">
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/')}
          >
            Voltar para Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
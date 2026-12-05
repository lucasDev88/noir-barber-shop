"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function hashPassword(password) {
    return bcryptjs_1.default.hash(password, 12);
}
async function main() {
    console.log('🌱 Starting database seed...');
    // Clean existing data (in order due to foreign keys)
    await prisma.payment.deleteMany();
    await prisma.appointment.deleteMany();
    await prisma.availability.deleteMany();
    await prisma.professionalService.deleteMany();
    await prisma.professionalSpecialty.deleteMany();
    await prisma.professional.deleteMany();
    await prisma.service.deleteMany();
    await prisma.user.deleteMany();
    console.log('🗑️  Cleaned existing data');
    // ============================================
    // CREATE USERS
    // ============================================
    const passwordHash = await hashPassword('123456');
    const adminUser = await prisma.user.create({
        data: {
            email: 'admin@noirbarber.com',
            passwordHash,
            name: 'Admin Noir',
            phone: '(11) 99999-0000',
            role: client_1.UserRole.ADMIN,
        },
    });
    const clientUser = await prisma.user.create({
        data: {
            email: 'cliente@exemplo.com',
            passwordHash,
            name: 'João Cliente',
            phone: '(11) 98888-7777',
            role: client_1.UserRole.CLIENT,
        },
    });
    // Professional users
    const rafaelUser = await prisma.user.create({
        data: {
            email: 'rafael@noirbarber.com',
            passwordHash,
            name: 'Rafael Silva',
            phone: '(11) 97777-6666',
            role: client_1.UserRole.PROFESSIONAL,
        },
    });
    const carlosUser = await prisma.user.create({
        data: {
            email: 'carlos@noirbarber.com',
            passwordHash,
            name: 'Carlos Mendes',
            phone: '(11) 96666-5555',
            role: client_1.UserRole.PROFESSIONAL,
        },
    });
    const marcosUser = await prisma.user.create({
        data: {
            email: 'marcos@noirbarber.com',
            passwordHash,
            name: 'Marcos Oliveira',
            phone: '(11) 95555-4444',
            role: client_1.UserRole.PROFESSIONAL,
        },
    });
    console.log('👥 Created users');
    // ============================================
    // CREATE SERVICES
    // ============================================
    const services = await Promise.all([
        prisma.service.create({
            data: {
                name: 'Corte Clássico',
                description: 'Corte tradicional para homens com estilo clássico.',
                price: 8000, // R$ 80,00 in cents
                durationMinutes: 45,
                icon: 'cut',
                imageUrl: '/assets/services/cut.svg',
                popular: true,
            },
        }),
        prisma.service.create({
            data: {
                name: 'Barba Premium',
                description: 'Modelagem completa de barba com produtos premium.',
                price: 12000,
                durationMinutes: 60,
                icon: 'beard',
                imageUrl: '/assets/services/beard.svg',
                popular: true,
            },
        }),
        prisma.service.create({
            data: {
                name: 'Corte Moderno',
                description: 'Estilo contemporâneo com linhas definidas.',
                price: 9000,
                durationMinutes: 50,
                icon: 'cut',
                imageUrl: '/assets/services/modern-cut.svg',
                popular: false,
            },
        }),
        prisma.service.create({
            data: {
                name: 'Barba Light',
                description: 'Manutenção leve da barba com toque natural.',
                price: 8500,
                durationMinutes: 40,
                icon: 'beard',
                imageUrl: '/assets/services/light-beard.svg',
                popular: false,
            },
        }),
        prisma.service.create({
            data: {
                name: 'Corte para Cabelo Curto',
                description: 'Corte adequado para cabelos curtos e modernos.',
                price: 7000,
                durationMinutes: 35,
                icon: 'short-hair',
                imageUrl: '/assets/services/short.svg',
                popular: false,
            },
        }),
        prisma.service.create({
            data: {
                name: 'Barba Premium Plus',
                description: 'Modelagem avançada com acabamento detalhado.',
                price: 15000,
                durationMinutes: 75,
                icon: 'beard',
                imageUrl: '/assets/services/premium-beard.svg',
                popular: true,
            },
        }),
    ]);
    console.log('✂️  Created services');
    // ============================================
    // CREATE PROFESSIONALS
    // ============================================
    const rafael = await prisma.professional.create({
        data: {
            userId: rafaelUser.id,
            bio: 'Especialista em cortes modernos e barbas premium.',
            role: 'Barbeiro Sênior',
            specialties: {
                create: [
                    { name: 'Corte Moderno' },
                    { name: 'Barba Premium' },
                ],
            },
            services: {
                create: [
                    { serviceId: services[2].id }, // Corte Moderno
                    { serviceId: services[1].id }, // Barba Premium
                    { serviceId: services[5].id }, // Barba Premium Plus
                ],
            },
            availabilities: {
                create: [
                    { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }, // Monday
                    { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' }, // Tuesday
                    { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' }, // Wednesday
                    { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' }, // Thursday
                    { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' }, // Friday
                    { dayOfWeek: 6, startTime: '09:00', endTime: '14:00' }, // Saturday
                ],
            },
        },
    });
    const carlos = await prisma.professional.create({
        data: {
            userId: carlosUser.id,
            bio: 'Especialista em cortes clássicos e cuidados com a barba.',
            role: 'Barbeiro Clássico',
            specialties: {
                create: [
                    { name: 'Corte Clássico' },
                    { name: 'Barba Premium' },
                ],
            },
            services: {
                create: [
                    { serviceId: services[0].id }, // Corte Clássico
                    { serviceId: services[1].id }, // Barba Premium
                    { serviceId: services[3].id }, // Barba Light
                ],
            },
            availabilities: {
                create: [
                    { dayOfWeek: 1, startTime: '10:00', endTime: '19:00' },
                    { dayOfWeek: 2, startTime: '10:00', endTime: '19:00' },
                    { dayOfWeek: 3, startTime: '10:00', endTime: '19:00' },
                    { dayOfWeek: 4, startTime: '10:00', endTime: '19:00' },
                    { dayOfWeek: 5, startTime: '10:00', endTime: '18:00' },
                    { dayOfWeek: 6, startTime: '09:00', endTime: '15:00' },
                ],
            },
        },
    });
    const marcos = await prisma.professional.create({
        data: {
            userId: marcosUser.id,
            bio: 'Especialista em estilos contemporâneos e cortes para cabelos curtos.',
            role: 'Especialista em Estilo',
            specialties: {
                create: [
                    { name: 'Corte Moderno' },
                    { name: 'Corte para Cabelo Curto' },
                ],
            },
            services: {
                create: [
                    { serviceId: services[2].id }, // Corte Moderno
                    { serviceId: services[4].id }, // Corte para Cabelo Curto
                    { serviceId: services[0].id }, // Corte Clássico
                ],
            },
            availabilities: {
                create: [
                    { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
                    { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
                    { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
                    { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' },
                    { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
                ],
            },
        },
    });
    console.log('👨‍💼 Created professionals with specialties, services, and availabilities');
    // ============================================
    // CREATE SAMPLE APPOINTMENTS
    // ============================================
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
    await prisma.appointment.create({
        data: {
            clientId: clientUser.id,
            professionalId: rafael.id,
            serviceId: services[0].id, // Corte Clássico
            date: tomorrow,
            time: '10:00',
            status: client_1.AppointmentStatus.CONFIRMED,
            notes: 'Primeira visita',
        },
    });
    await prisma.appointment.create({
        data: {
            clientId: clientUser.id,
            professionalId: carlos.id,
            serviceId: services[1].id, // Barba Premium
            date: dayAfterTomorrow,
            time: '15:30',
            status: client_1.AppointmentStatus.SCHEDULED,
        },
    });
    console.log('📅 Created sample appointments');
    console.log('✅ Seed completed successfully!');
    console.log('');
    console.log('📋 Test credentials:');
    console.log('   Admin:    admin@noirbarber.com    / 123456');
    console.log('   Client:   cliente@exemplo.com     / 123456');
    console.log('   Pro 1:    rafael@noirbarber.com   / 123456');
    console.log('   Pro 2:    carlos@noirbarber.com   / 123456');
    console.log('   Pro 3:    marcos@noirbarber.com   / 123456');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map
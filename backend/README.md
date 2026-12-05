# Noir Barber Shop - Backend

Backend API for Noir Barber Shop built with Clean Architecture principles.

## 🏗️ Architecture

```
src/
├── domain/                 # Enterprise Business Rules
│   ├── entities/          # Core domain entities (User, Service, Professional, Appointment, etc.)
│   └── repositories/      # Repository interfaces (ports)
├── application/           # Application Business Rules
│   └── use-cases/         # Use cases / Interactors
├── infrastructure/        # Frameworks & Drivers
│   ├── database/          # Prisma client & database config
│   ├── repositories/      # Repository implementations (Prisma)
│   └── di/                # Dependency injection container (Inversify)
└── presentation/          # Interface Adapters
    ├── controllers/       # HTTP controllers
    ├── routes/            # Express route definitions
    └── middleware/        # Auth, error handling, validation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+ (or Docker)

### Installation

```bash
cd backend

# Install dependencies
npm install

# Start PostgreSQL with Docker
docker-compose up -d

# Copy environment file
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed

# Start development server
npm run dev
```

### Test Credentials (after seed)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@noirbarber.com | 123456 |
| Client | cliente@exemplo.com | 123456 |
| Professional 1 | rafael@noirbarber.com | 123456 |
| Professional 2 | carlos@noirbarber.com | 123456 |
| Professional 3 | marcos@noirbarber.com | 123456 |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/change-password` - Change password (protected)

### Services
- `GET /api/services` - List all services
- `GET /api/services/popular` - List popular services
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create service (admin)
- `PUT /api/services/:id` - Update service (admin)
- `DELETE /api/services/:id` - Delete service (admin)

### Professionals
- `GET /api/professionals` - List all professionals
- `GET /api/professionals/with-services` - List with services
- `GET /api/professionals/:id` - Get professional by ID
- `GET /api/professionals/user/:userId` - Get professional by user ID
- `POST /api/professionals` - Create professional (admin)
- `PUT /api/professionals/:id` - Update professional (admin)
- `POST /api/professionals/:professionalId/availabilities` - Add availability
- `DELETE /api/professionals/availabilities/:availabilityId` - Remove availability
- `DELETE /api/professionals/:id` - Delete professional (admin)

### Appointments
- `GET /api/appointments` - List appointments (with filters)
- `GET /api/appointments/:id` - Get appointment by ID
- `GET /api/appointments/client/:clientId` - Get client appointments
- `GET /api/appointments/professional/:professionalId` - Get professional appointments
- `GET /api/appointments/professional/:professionalId/slots?date=2026-01-15` - Get available slots
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

## 🔐 Authentication

All endpoints except `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh` require authentication.

Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start with hot reload (tsx watch)
npm run build            # Compile TypeScript
npm run start            # Run compiled JS

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations (dev)
npm run prisma:migrate:prod  # Deploy migrations (prod)
npm run prisma:seed      # Seed database
npm run prisma:studio    # Open Prisma Studio
npm run db:push          # Push schema changes (no migration)
npm run db:reset         # Reset database (⚠️ destroys data)

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode

# Linting
npm run lint             # Run ESLint
```

## 📦 Project Structure Details

### Domain Layer (`src/domain/`)
- **Entities**: Pure TypeScript classes with business logic (no external dependencies)
- **Repositories**: Interfaces defining data access contracts

### Application Layer (`src/application/`)
- **Use Cases**: Orchestrate domain entities to fulfill business requirements
- **DTOs**: Data transfer objects for input/output

### Infrastructure Layer (`src/infrastructure/`)
- **Prisma Client**: Database connection singleton
- **Repository Implementations**: Prisma-specific implementations of domain interfaces
- **DI Container**: InversifyJS for dependency injection

### Presentation Layer (`src/presentation/`)
- **Controllers**: Handle HTTP requests, delegate to use cases
- **Routes**: Express router definitions
- **Middleware**: Auth, error handling, validation

## 🧪 Testing Strategy

- Unit tests for domain entities and use cases
- Integration tests for repository implementations
- E2E tests for API endpoints

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | development |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_REFRESH_SECRET` | Refresh token secret | Required |
| `JWT_EXPIRES_IN` | Access token expiry | 7d |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | 30d |
| `CORS_ORIGIN` | Frontend URL | http://localhost:5173 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## 🔄 Database Schema

Key models:
- **User**: Authentication & roles (CLIENT, PROFESSIONAL, ADMIN)
- **Service**: Barber services with pricing
- **Professional**: Barbers with specialties & availabilities
- **Availability**: Weekly schedule per professional
- **Appointment**: Bookings linking client, professional, service
- **Payment**: Payment records (for future integration)

## 📚 Clean Code Principles Applied

1. **Dependency Rule**: Inner layers don't depend on outer layers
2. **Single Responsibility**: Each class has one reason to change
3. **Open/Closed**: Extensible without modification
4. **Interface Segregation**: Small, focused interfaces
5. **Dependency Inversion**: Depend on abstractions, not concretions
6. **Meaningful Names**: Clear, intention-revealing names
7. **Small Functions**: Functions do one thing well
8. **No Magic Numbers**: Constants with descriptive names
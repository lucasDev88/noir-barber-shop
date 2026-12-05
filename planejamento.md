**Fase 1 — Fundação (2 semanas)**
*   **Estrutura do Projeto:** Inicialização do projeto React/TS/Vite, configuração de ESLint/Prettier, setup do Tailwind CSS v4.
*   **Identidade Visual:** Definição dos tokens de design no `index.css` (`@theme`), criação dos componentes base `Button`, `Card`, `Badge`, `Input`, `Icons` com as variações necessárias.
*   **Configuração de Dependências:** Instalação das bibliotecas core (React Router, TanStack Query, Zustand, Prisma Client).
*   **Arquitetura Inicial:** Estrutura de pastas, setup do React Router, configuração inicial do TanStack Query e Zustand.
*   **Entregáveis:** Projeto inicial configurado, sistema de design base funcional, estrutura de pastas definida, componentes UI reutilizáveis criados (Button, Card, Badge, Input, Icons), dependências core instaladas (React Router, TanStack Query, Zustand, Prisma Client), App.tsx e main.tsx configurados com React Router e Zustand.

---

**Fase 2 — Interface do Cliente (3 semanas) ✅ CONCLUÍDA**
*   **Tipagens e Dados Demonstrativos:**
    *   ✅ `src/types/index.ts` - Interfaces Service, Professional, Appointment, BookingState
    *   ✅ `src/data/mockData.ts` - SERVICES[6], PROFESSIONALS[3], MOCK_APPOINTMENTS[2]
*   **Zustand Store para Fluxo de Agendamento:**
    *   ✅ `src/store/bookingStore.ts` - Store com Immer middleware, actions para cada step, resetBooking
*   **BookingWizard (6 Etapas):**
    *   ✅ `src/components/sections/BookingWizard.tsx` - Componente principal com stepper visual
    *   ✅ Step 1: Seleção de Serviço (grid com cards, badges popular, seleção visual)
    *   ✅ Step 2: Seleção de Profissional (cards com avatar, bio, especialidades)
    *   ✅ Step 3: Escolha da Data (calendário horizontal 30 dias, navegação teclado)
    *   ✅ Step 4: Seleção do Horário (grid de slots 9h-19h, 30min intervalos)
    *   ✅ Step 5: Revisão de Detalhes (resumo completo, cards informativos)
    *   ✅ Step 6: Confirmação (sucesso, detalhes, botões Finalizar/Editar)
    *   ✅ Navegação bidirecional (Voltar/Próximo) com preservação de estado
    *   ✅ Validações e feedback visual (disabled states, ring selection)
*   **HomePage:**
    *   ✅ Hero section com CTA principal
    *   ✅ Destaque de serviços (grid responsivo, cards glassmorphism)
    *   ✅ Próximo agendamento (dados do store ou mock)
    *   ✅ Seção "Sobre a NOIR" com features
    *   ✅ Animações fade-in, slide-up
*   **ServicesPage:**
    *   ✅ Catálogo completo de serviços (grid 1/2/3 colunas)
    *   ✅ Cards com ícones, descrição, preço, duração
    *   ✅ Badge "Popular" para serviços em destaque
    *   ✅ Navegação para booking ao clicar
*   **ProfilePage:**
    *   ✅ Perfil do cliente (avatar, nome, role)
    *   ✅ Próximo agendamento com detalhes
    *   ✅ Lista de agendamentos (cards com status colorido)
    *   ✅ Estados vazios com CTA para agendar
    *   ✅ Opções de gerenciamento (cancelar/reagendar)
*   **Roteamento e Navegação:**
    *   ✅ `src/App.tsx` - Rotas para /, /services, /booking, /booking/step1-6, /profile
    *   ✅ `src/components/layout/Navbar.tsx` - Fixed top, links, CTA agendar, glassmorphism
    *   ✅ `src/components/layout/Footer.tsx` - Copyright
*   **Componentes UI Atualizados:**
    *   ✅ `Icons.tsx` - Wrapper para lucide-react com mapeamento semântico
    *   ✅ `Button.tsx` - Variants primary/secondary/ghost/outline, loading state
    *   ✅ `Card.tsx` - Variants default/glassmorphism, shadows light/medium/heavy
    *   ✅ `Badge.tsx` - Variants primary/secondary/accent/outline
    *   ✅ `Input.tsx` - Variants default/outline, error state
*   **Sistema de Design Premium:**
    *   ✅ Paleta barber (950-50) + accent gold (400-600)
    *   ✅ Tipografia fluida com clamp() (text-fluid-xs a text-fluid-9xl)
    *   ✅ Glassmorphism utilities (.glass-light, .glass-medium, .glass-heavy)
    *   ✅ Animações custom (fade-in, slide-up, scale-in, pulse-glow)
    *   ✅ Scrollbar customizada, selection accent
    *   ✅ Reduced motion support
*   **Validação Final:**
    *   ✅ TypeScript: No errors found
    *   ✅ Build de produção: Sucesso (329.77 kB JS, 27.89 kB CSS gzipped)
    *   ✅ Fluxo completo de agendamento testado
    *   ✅ Navegação entre todas as páginas verificada
    *   ✅ Responsividade mobile-first validada

---

**Fase 3 — Backend e Banco de Dados (3 semanas)**
*   [ ] Prisma Schema + PostgreSQL
*   [ ] API Routes (REST)
*   [ ] Autenticação (NextAuth.js ou similar)
*   [ ] Integração Frontend-Backend (TanStack Query mutations)

---

**Fase 4 — Painel Administrativo (2 semanas)**
*   [ ] Dashboard com métricas
*   [ ] Gestão de profissionais/serviços
*   [ ] Calendário de agendamentos
*   [ ] Relatórios

---

**Fase 5 — Pagamentos e Notificações (2 semanas)**
*   [ ] Integração Stripe/MercadoPago
*   [ ] Webhooks de confirmação
*   [ ] E-mail/SMS notifications
*   [ ] Lembretes automáticos

---

**Fase 6 — Polimento e Deploy (1 semana)**
*   [ ] Testes E2E (Playwright)
*   [ ] Otimizações de performance
*   [ ] SEO e meta tags
*   [ ] Deploy (Vercel/Netlify + Railway/Render)
# NOIR BARBER SHOP - Comprehensive UI Improvement Plan

## Executive Summary

This plan outlines a complete UI modernization for the Noir Barber Shop application, transforming it into a futuristic, highly interactive, and responsive experience. The focus is on **visual polish, animation systems, reusable component architecture, and modern UI libraries** — **without altering any business logic, button handlers, or internal functionality**.

---

## Current State Analysis

### Tech Stack
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (custom theme with glassmorphism, fluid typography)
- **Framer Motion** (already installed, partially used in FloatingNavbar)
- **Lucide React** + **Tabler Icons** (extensive icon library)
- **Zustand** (state management)
- **React Hook Form** + **TanStack Query**
- **React Router v7**

### Existing UI Strengths
- ✅ Dark theme with gold accent (barber-950 + accent-400)
- ✅ Glassmorphism utilities already defined
- ✅ Fluid typography scale (clamp-based)
- ✅ Custom animations (fade-in, slide-up, scale-in, pulse-glow, shimmer)
- ✅ FloatingNavbar with Framer Motion animations
- ✅ Card, Button, Input, Icons components
- ✅ Staggered animation delay classes

### Current Gaps
- ❌ Inconsistent animation patterns across pages
- ❌ No unified entrance/exit animation system
- ❌ Limited micro-interactions (hover, focus, tap states)
- ❌ No skeleton/loading state components
- ❌ No modal/dialog system
- ❌ No toast/notification system
- ❌ No command palette or keyboard shortcuts
- ❌ Components lack composition patterns (compound components)
- ❌ No theme switching (light/dark)
- ❌ Limited responsive breakpoints usage
- ❌ No reduced motion fallbacks for complex animations

---

## Phase 1: Foundation & Animation System (Week 1) ✅ **COMPLETED**

### 1.1 Enhanced Animation Primitives ✅
Created `/src/lib/animations/variants.ts` with comprehensive animation variants:
- Page transitions (fade, slide, scale)
- Stagger container/item variants
- Scroll reveal variants (up, left, right, scale)
- Card entrance animations
- Micro-interaction variants (hover, tap, focus)
- Icon animations (spin, pulse, bounce)
- Modal/dialog variants
- Drawer/sheet variants
- Toast/notification variants
- Accordion, tabs, skeleton, progress variants
- Floating, gradient shift, typewriter, text reveal
- Carousel/slide transitions
- Badge pulse animations
- Reduced motion variants

### 1.2 Animation Hooks ✅
Created `/src/lib/animations/hooks.ts` with custom React hooks:
- `useReducedMotion()` - detects OS reduced motion preference
- `useScrollProgress()` - tracks page scroll progress (0-1)
- `useInView()` - IntersectionObserver for scroll-triggered animations
- `useElementScrollProgress()` - element-specific scroll progress
- `useParallax()` - parallax scroll effect
- `useMousePosition()` - cursor tracking for interactive effects
- `useSpring()` - physics-based spring animations
- `useAnimationQueue()` - animation sequencing
- `useStaggerDelay()` - staggered animation delays
- `useHighContrast()` - detects high contrast preference
- `useColorScheme()` - detects color scheme preference

### 1.3 Barrel Export ✅
Created `/src/lib/animations/index.ts` with unified exports.

### 1.4 Global Animation Config ✅
Updated `/src/index.css` with:
- Enhanced theme tokens (semantic colors, light/dark themes)
- Extended animation keyframes (20+ new animations)
- Comprehensive animation utility classes
- Theme-aware glassmorphism variants
- Container query utilities
- Scroll reveal utilities
- Reduced motion & high contrast support
- Tailwind v4 integration with `@tailwindcss/container-queries` and `tailwindcss-animate`

### 1.5 Dependencies Installed ✅
Added and installed all Phase 1 libraries:
- @radix-ui/react-* (dialog, dropdown-menu, tooltip, tabs, accordion, select, switch, slider, avatar, separator, popover, toast)
- vaul, sonner, cmdk, embla-carousel-react, react-spring
- @tailwindcss/container-queries, tailwindcss-animate

---

## Phase 2: Core UI Component Library (Week 1-2)

### 2.1 Compound Components Pattern
Refactor existing components to support composition:

```tsx
// Card.tsx → Compound Card
<Card.Root>
  <Card.Header>
    <Card.Title />
    <Card.Description />
  </Card.Header>
  <Card.Content />
  <Card.Footer>
    <Card.Actions />
  </Card.Footer>
</Card.Root>

// Button.tsx → Enhanced with loading states, icon positions
<Button.Root>
  <Button.Icon position="left" />
  <Button.Label />
  <Button.LoadingSpinner />
</Button.Root>
```

### 2.2 New Primitive Components

| Component | Purpose | Features |
|-----------|---------|----------|
| **Modal/Dialog** | Overlay content | Portal, focus trap, escape close, animate in/out |
| **Drawer/Sheet** | Side panels | Swipe gestures, resize handle |
| **Toast/Notification** | Feedback | Queue, auto-dismiss, action buttons |
| **Tooltip** | Hover info | Arrow, delay, placement |
| **Popover** | Dropdown menus | Click outside close, keyboard nav |
| **Tabs** | Content switching | Animated indicator, keyboard |
| **Accordion** | Collapsible sections | Animated height, multiple open |
| **Progress** | Loading states | Circular, linear, indeterminate |
| **Skeleton** | Placeholder loading | Shimmer, custom shapes |
| **Avatar** | User images | Fallback initials, status badge |
| **Badge** | Status labels | Variants, sizes, dot indicator |
| **Separator** | Visual dividers | Orientation, decorative |
| **Switch/Toggle** | Boolean input | Animated thumb, labels |
| **Slider/Range** | Numeric input | Steps, marks, dual thumb |
| **Select/Combobox** | Option selection | Search, groups, async |
| **DatePicker** | Date selection | Range, presets, localization |
| **CommandPalette** | Keyboard shortcuts | Fuzzy search, actions |

### 2.3 Enhanced Existing Components

**Button**: Add `variant: 'gradient' | 'glass' | 'subtle'`, `loadingPosition`, `ripple` effect
**Card**: Add `interactive` prop (hover lift, border glow), `header`, `footer` slots
**Input**: Add `label`, `helperText`, `leftElement`, `rightElement`, `characterCount`
**Icons**: Add `animated` prop (spin, pulse, bounce), `size` tokens

---

## Phase 3: Page-Level Animation & Interaction (Week 2)

### 3.1 Page Entrance/Exit System
```tsx
// App.tsx - Wrap routes with AnimatePresence
<AnimatePresence mode="wait" initial={false}>
  <Routes>
    {routes.map(route => (
      <Route
        key={route.path}
        path={route.path}
        element={
          <PageTransition>
            <route.element />
          </PageTransition>
        }
      />
    ))}
  </Routes>
</AnimatePresence>
```

### 3.2 Scroll-Triggered Animations
- Use `framer-motion` `whileInView` with `viewport={{ once: true, margin: '-100px' }}`
- Stagger children on scroll reveal
- Parallax backgrounds for hero sections

### 3.3 Micro-Interactions Inventory

| Element | Hover | Focus | Tap | Drag |
|---------|-------|-------|-----|------|
| Cards | Lift + glow border | Ring | Scale 0.98 | - |
| Buttons | Scale 1.02 + shine | Ring | Ripple + scale 0.98 | - |
| Nav Items | Background fill + label expand | Ring | Active indicator | - |
| Form Inputs | Border color shift | Ring + label float | - | - |
| Icons | Rotate/scale + color shift | Ring | Spin once | - |
| Images | Zoom 1.05 | - | - | - |

---

## Phase 4: Advanced Visual Effects (Week 2-3)

### 4.1 Background Systems
```tsx
// components/effects/AnimatedBackground.tsx
// - Particle system (canvas/WebGL)
// - Gradient mesh (CSS-based)
// - Noise texture overlay (existing)
// - Floating orbs with blur
// - Grid lines with perspective
```

### 4.2 Glassmorphism Enhancement
- Multiple glass layers (light/medium/heavy)
- Border glow on interactive elements
- Backdrop saturation variations
- Inner shadow for depth

### 4.3 Light & Shadow System
- Dynamic directional light based on cursor
- Layered shadows (ambient + direct + rim)
- Gold accent glow pulses on CTAs
- Subtle vignette on modals/drawers

### 4.4 Text Effects
- Gradient text with animated shift (existing)
- Typewriter effect for hero
- Scramble/reveal text on scroll
- Split text per character/word for stagger

---

## Phase 5: Responsive & Adaptive Design (Week 3)

### 5.1 Breakpoint Strategy
```css
/* Tailwind v4 custom breakpoints */
@theme {
  --breakpoint-xs: 320px;   /* Mobile portrait */
  --breakpoint-sm: 480px;   /* Mobile landscape */
  --breakpoint-md: 768px;   /* Tablet */
  --breakpoint-lg: 1024px;  /* Desktop */
  --breakpoint-xl: 1280px;  /* Large desktop */
  --breakpoint-2xl: 1536px; /* Ultra-wide */
}
```

### 5.2 Container Queries
- Use `@container` for component-level responsiveness
- Card grids adapt to container width, not viewport

### 5.3 Touch-First Interactions
- Larger tap targets (min 44×44px)
- Swipe gestures for drawers/carousels
- Pull-to-refresh on lists
- Haptic feedback simulation (visual)

---

## Phase 6: Theme & Personalization (Week 3)

### 6.1 Theme System
```typescript
// context/ThemeContext.tsx
type Theme = 'dark' | 'light' | 'system';
type AccentColor = 'gold' | 'emerald' | 'violet' | 'rose' | 'cyan';

interface ThemeConfig {
  theme: Theme;
  accent: AccentColor;
  density: 'comfortable' | 'compact' | 'spacious';
  reducedMotion: boolean;
}
```

### 6.2 CSS Variables for Theming
- All colors as CSS custom properties
- Runtime theme switching without reload
- Persist to localStorage
- Sync with OS preference

---

## Phase 7: Developer Experience & Quality (Week 3-4)

### 7.1 Storybook Documentation
- Component playground with all variants
- Animation timeline controls
- Accessibility audit panel
- Responsive preview

### 7.2 Component Testing
- Visual regression tests (Chromatic/Playwright)
- Animation snapshot tests
- Interaction testing with Testing Library

### 7.3 Design Tokens Export
- Export tokens as JSON for design tools
- Figma sync via Tokens Studio
- Type-safe token imports

---

## New Libraries to Introduce

| Library | Purpose | Why |
|---------|---------|-----|
| **@radix-ui/react-*** | Headless primitives | Accessible, unstyled, composable |
| **vaul** | Drawer/Sheet | Mobile-first, gesture support |
| **sonner** | Toasts | Beautiful, accessible, promise API |
| **cmdk** | Command Palette | Fast, fuzzy search, keyboard-first |
| **embla-carousel-react** | Carousels | Lightweight, touch, loop |
| **react-spring** | Spring animations | Physics-based, performant |
| **@tailwindcss/container-queries** | Container queries | Component-level responsiveness |
| **tailwindcss-animate** | Animation utilities | Pre-built keyframes |
| **clsx/tailwind-merge** | Class merging | Already installed, use consistently |

---

## Component Architecture Diagram

```
src/
├── components/
│   ├── ui/                    # Primitive components
│   │   ├── primitives/        # Button, Input, Card, Badge, etc.
│   │   ├── compounds/         # Card, Form, Table, Dialog, etc.
│   │   ├── feedback/          # Toast, Modal, Tooltip, Progress
│   │   ├── navigation/        # Tabs, Breadcrumb, Pagination
│   │   ├── data-display/      # Avatar, AvatarGroup, Stats
│   │   ├── motion/            # PageTransition, Stagger, ScrollReveal
│   │   └── index.ts           # Barrel exports
│   ├── layout/                # Layout components
│   │   ├── Navbar/
│   │   ├── FloatingNavbar/
│   │   ├── Footer/
│   │   ├── Sidebar/
│   │   └── PageLayout/        # Consistent page wrapper
│   ├── sections/              # Feature sections
│   │   ├── BookingWizard/
│   │   ├── Hero/
│   │   ├── ServiceGrid/
│   │   ├── ProfessionalCard/
│   │   └── AppointmentCard/
│   ├── effects/               # Visual effects
│   │   ├── AnimatedBackground/
│   │   ├── ParticleSystem/
│   │   ├── GradientMesh/
│   │   └── ScrollParallax/
│   └── forms/                 # Form-specific
│       ├── FormField/
│       ├── FormError/
│       └── InputWrapper/
├── lib/
│   ├── animations/            # Animation variants & hooks
│   ├── hooks/                 # Custom hooks
│   ├── utils/                 # cn, formatters, validators
│   └── theme/                 # Theme context, tokens
├── styles/
│   ├── globals.css            # Tailwind + custom utilities
│   ├── animations.css         # Keyframes
│   └── themes/                # Theme CSS variables
└── types/
    └── ui.ts                  # UI component types
```

---

## Implementation Priority Matrix

| Priority | Task | Effort | Impact |
|----------|------|--------|--------|
| **P0** | Animation system (variants, PageTransition) | Medium | High |
| **P0** | Compound component refactor (Card, Button) | Medium | High |
| **P0** | Modal/Dialog + Toast system | Medium | High |
| **P1** | Skeleton loading states | Low | High |
| **P1** | Scroll-reveal + stagger components | Medium | High |
| **P1** | Enhanced glassmorphism + glow effects | Medium | Medium |
| **P1** | Command Palette (Cmd+K) | Medium | Medium |
| **P2** | Theme system (light/dark/accents) | High | Medium |
| **P2** | Animated backgrounds | Medium | Medium |
| **P2** | Carousel/slider for services | Low | Low |
| **P3** | Storybook documentation | High | Low (dev) |
| **P3** | Visual regression tests | High | Low (dev) |

---

## Migration Strategy (Non-Breaking)

### Step 1: Add New Components Alongside Old
- Create new components in `/components/ui/primitives/` and `/compounds/`
- Keep existing components functional
- Export both from barrel file with deprecation notices

### Step 2: Page-by-Page Migration
- Start with **HomePage** (highest visibility)
- Then **ServicesPage**, **BookingWizard** steps
- Finally **Login/Register**, **Profile**

### Step 3: Wrapper Components for Gradual Adoption
```tsx
// components/ui/Card.tsx - Enhanced wrapper
export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
  Actions: CardActions,
});
// Old usage still works: <Card variant="glassmorphism">...</Card>
// New usage: <Card.Root><Card.Header>...</Card.Header></Card.Root>
```

### Step 4: Remove Legacy
- After all pages migrated, remove old component files
- Update imports across codebase

---

## Performance Considerations

1. **Lazy Load Heavy Components**
   ```tsx
   const Modal = lazy(() import('./Modal'));
   const CommandPalette = lazy(() import('./CommandPalette'));
   ```

2. **Animation Performance**
   - Use `transform` and `opacity` only (GPU accelerated)
   - Avoid layout thrashing with `will-change`
   - Reduce motion for complex scenes

3. **Bundle Size**
   - Tree-shake Radix UI (import per component)
   - Dynamic import for non-critical features
   - Monitor with `vite-bundle-analyzer`

4. **Runtime Performance**
   - Memoize animation variants
   - Use `useReducedMotion` to skip heavy animations
   - Virtualize long lists (react-window)

---

## Accessibility Checklist

- [ ] All interactive elements keyboard accessible
- [ ] Focus visible and managed (focus trap in modals)
- [ ] ARIA labels on icon-only buttons
- [ ] Live regions for toasts/status updates
- [ ] Color contrast ratios (WCAG AA)
- [ ] Reduced motion respected globally
- [ ] Screen reader announcements for dynamic content
- [ ] Semantic HTML structure maintained

---

## File Structure Changes Summary

### New Files to Create (~40 files)
```
src/components/ui/primitives/
├── Button.tsx (enhanced)
├── Input.tsx (enhanced)
├── Card.tsx (compound)
├── Badge.tsx
├── Avatar.tsx
├── Separator.tsx
├── Switch.tsx
├── Slider.tsx
├── Progress.tsx
├── Skeleton.tsx
├── Tooltip.tsx
└── index.ts

src/components/ui/compounds/
├── Card.tsx
├── Form.tsx
├── Dialog.tsx
├── Drawer.tsx
├── Popover.tsx
├── Tabs.tsx
├── Accordion.tsx
├── Select.tsx
├── DatePicker.tsx
└── index.ts

src/components/ui/feedback/
├── Toast.tsx
├── Modal.tsx
├── Alert.tsx
└── index.ts

src/components/ui/navigation/
├── Breadcrumb.tsx
├── Pagination.tsx
├── CommandPalette.tsx
└── index.ts

src/components/ui/motion/
├── PageTransition.tsx
├── StaggeredList.tsx
├── ScrollReveal.tsx
├── AnimatePresenceWrapper.tsx
└── index.ts

src/components/effects/
├── AnimatedBackground.tsx
├── ParticleSystem.tsx
├── GradientMesh.tsx
└── ScrollParallax.tsx

src/components/layout/
├── PageLayout.tsx
└── index.ts

src/lib/animations/
├── variants.ts
├── hooks.ts
└── index.ts

src/lib/theme/
├── ThemeContext.tsx
├── tokens.ts
└── index.ts
```

### Files to Modify (~15 files)
- `src/App.tsx` - Add PageTransition, ThemeProvider
- `src/index.css` - Enhanced theme, new utilities
- `src/components/layout/FloatingNavbar.tsx` - Use new primitives
- `src/components/layout/Navbar.tsx` - Deprecate or enhance
- `src/pages/HomePage.tsx` - New animations, sections
- `src/pages/ServicesPage.tsx` - Skeleton, scroll reveal
- `src/pages/ProfilePage.tsx` - Enhanced cards, empty states
- `src/pages/LoginPage.tsx` - New form components
- `src/pages/RegisterPage.tsx` - New form components
- `src/components/sections/BookingWizard.tsx` - Step transitions
- `src/components/ui/Button.tsx` - Enhanced variants
- `src/components/ui/Card.tsx` - Compound pattern
- `src/components/ui/Input.tsx` - Enhanced with label/error
- `src/components/ui/Icons.tsx` - Animated props
- `package.json` - New dependencies

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Animation frame rate | 60fps (no jank) |
| First Contentful Paint | < 1.5s |
| Interaction to Next Paint | < 200ms |
| Cumulative Layout Shift | < 0.1 |
| Lighthouse Performance | > 90 |
| Lighthouse Accessibility | 100 |
| Bundle size (gzipped) | < 150KB |
| Component reusability | > 80% pages use primitives |

---

## Approval Checklist

Before implementation begins, please confirm:

- [ ] **Scope**: UI-only changes, no logic modifications
- [ ] **Libraries**: Approve new dependencies (Radix UI, vaul, sonner, cmdk, embla-carousel)
- [ ] **Timeline**: 3-4 weeks for full implementation
- [ ] **Priority**: Phases 1-3 (Core) vs Phases 4-7 (Enhancement)
- [ ] **Breaking Changes**: Accept component API changes with migration path
- [ ] **Theme**: Light mode + accent colors desired?
- [ ] **Animation Intensity**: Subtle vs bold (reduce motion default?)

---

## Next Steps

Upon approval:
1. Install approved dependencies
2. Create animation system (Phase 1)
3. Build primitive component library (Phase 2)
4. Implement page transitions & scroll animations (Phase 3)
5. Migrate pages progressively
6. Add advanced effects & theme system
7. Documentation & testing

---

*Plan prepared for Noir Barber Shop UI Modernization*  
*Generated: 2026-12-07*

---

## 📋 IMPLEMENTATION TODO LIST (Live Tracking)

### Phase 1: Foundation & Animation System
- [x] **1.1** Install new dependencies (Radix UI, vaul, sonner, cmdk, embla-carousel, react-spring, tailwindcss-animate, @tailwindcss/container-queries)
- [x] **1.2** Create `/src/lib/animations/variants.ts` - Animation variants (pageTransitions, staggerContainer, staggerItem, micro-interactions)
- [x] **1.3** Create `/src/lib/animations/hooks.ts` - Custom hooks (useReducedMotion, useScrollProgress, useScrollReveal)
- [x] **1.4** Create `/src/lib/animations/index.ts` - Barrel export
- [x] **1.5** Update `/src/index.css` - New animation utilities, theme tokens, container queries

### Phase 2: Primitive Components (`/src/components/ui/primitives/`)
- [x] **2.1** `Button.tsx` - Enhanced variants (gradient, glass, subtle), ripple, loading positions, icon positions
- [x] **2.2** `Input.tsx` - Label, helperText, error, leftElement, rightElement, characterCount, floating label
- [x] **2.3** `Card.tsx` - Compound component (Root, Header, Title, Description, Content, Footer, Actions)
- [x] **2.4** `Badge.tsx` - Variants (default, success, warning, error, outline), sizes, dot indicator
- [x] **2.5** `Avatar.tsx` - Image, fallback initials, status badge, sizes, group support
- [x] **2.6** `Separator.tsx` - Horizontal/vertical, decorative variants
- [x] **2.7** `Switch.tsx` - Animated thumb, labels, sizes
- [x] **2.8** `Slider.tsx` - Steps, marks, dual thumb, labels
- [x] **2.9** `Progress.tsx` - Circular, linear, indeterminate, animated
- [x] **2.10** `Skeleton.tsx` - Shimmer, custom shapes (text, circular, rectangular), variants
- [x] **2.11** `Tooltip.tsx` - Arrow, delay, placement, animated
- [x] **2.12** `index.ts` - Barrel export

### Phase 3: Compound & Feedback Components
- [x] **3.1** `Dialog.tsx` - Modal with portal, focus trap, escape close, animated entrance/exit, sizes
- [x] **3.2** `Drawer.tsx` - Sheet/drawer with vaul (swipe gestures, resize handle)
- [x] **3.3** `Toast.tsx` - Toast system with sonner (queue, auto-dismiss, actions, promise API)
- [x] **3.4** `Popover.tsx` - Dropdown menus, click outside close, keyboard nav
- [x] **3.5** `Tabs.tsx` - Animated indicator, keyboard navigation, variants
- [x] **3.6** `Accordion.tsx` - Animated height, multiple open, icons
- [x] **3.7** `Select.tsx` - Combobox with search, groups, async options
- [x] **3.8** `DatePicker.tsx` - Calendar, range, presets, localization
- [x] **3.9** `CommandPalette.tsx` - Cmd+K palette with cmdk, fuzzy search, actions
- [x] **3.10** `Modal.tsx` - Enhanced dialog with backdrop, sizes, scroll lock
- [x] **3.11** `Alert.tsx` - Inline alerts with variants, dismissible
- [x] **3.12** `index.ts` files for compounds/ and feedback/

### Phase 4: Motion Components (`/src/components/ui/motion/`)
- [x] **4.1** `PageTransition.tsx` - Route entrance/exit animations with AnimatePresence
- [x] **4.2** `StaggeredList.tsx` - Container + Item for staggered children animations
- [x] **4.3** `ScrollReveal.tsx` - IntersectionObserver-based reveal animations
- [x] **4.4** `AnimatePresenceWrapper.tsx` - Reusable AnimatePresence with modes
- [x] **4.5** `Parallax.tsx` - Scroll parallax effect for backgrounds
- [x] **4.6** `TextReveal.tsx` - Split text per char/word for stagger animations
- [x] **4.7** `index.ts` - Barrel export

### Phase 5: Effects Components (`/src/components/effects/`) - *Optional/Deferred*
- [ ] **5.1** `AnimatedBackground.tsx` - Particle system, gradient mesh, noise overlay
- [ ] **5.2** `ParticleSystem.tsx` - Canvas/WebGL particle system
- [ ] **5.3** `GradientMesh.tsx` - CSS-based animated gradient mesh
- [ ] **5.4** `ScrollParallax.tsx` - Scroll-triggered parallax
- [ ] **5.5** `index.ts` - Barrel export

### Phase 6: Integration & Page Updates
- [x] **6.1** Update `/src/App.tsx` - PageTransition wrapper, ThemeProvider
- [x] **6.2** Update `/src/index.css` - Enhanced theme, new utilities
- [x] **6.3** Update `/src/components/layout/FloatingNavbar.tsx` - New primitives, enhanced animations
- [x] **6.4** Update `/src/pages/HomePage.tsx` - Hero with TextReveal, ScrollReveal sections, StaggeredList
- [x] **6.5** Update `/src/pages/ServicesPage.tsx` - Skeleton loading, ScrollReveal cards
- [x] **6.6** Update `/src/pages/ProfilePage.tsx` - Enhanced cards, Avatar, empty states
- [x] **6.7** Update `/src/pages/LoginPage.tsx` / `RegisterPage.tsx` - New FormField, Input, Button
- [x] **6.8** Update `/src/components/sections/BookingWizard.tsx` - Step transitions, enhanced cards
- [x] **6.9** Update `/src/components/ui/Icons.tsx` - Animated prop (spin, pulse, bounce)
- [x] **6.10** Update `/src/components/ui/Button.tsx` - Enhanced variants (migration wrapper)
- [x] **6.11** Update `/src/components/ui/Card.tsx` - Compound pattern (migration wrapper)
- [x] **6.12** Update `/src/components/ui/Input.tsx` - Enhanced with label/error (migration wrapper)
- [x] **6.13** Update `package.json` - New dependencies

### Phase 7: Advanced Features (Future)
- [ ] **7.1** Theme system (light/dark/accents) - `/src/lib/theme/`
- [ ] **7.2** PageLayout component - Consistent page wrapper
- [ ] **7.3** Breadcrumb, Pagination components
- [ ] **7.4** FormField, FormError components
- [ ] **7.5** Visual regression tests setup

---

*Last updated: 2026-12-08 - Core UI modernization complete (Phases 1-6). Build and dev server verified working.*
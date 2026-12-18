# Security Remediation Plan - Noir Barber Shop Backend

## Overview
Based on the security review, this plan addresses **4 Critical**, **5 High**, **4 Medium**, and **2 Low** vulnerabilities.

**Status as of 2026-12-18: All Critical, High, and Medium vulnerabilities (except Refresh Token Rotation which requires DB migration) have been FIXED.**

## Priority Matrix

### 🔴 IMMEDIATE (Block Deploy) - Critical Vulnerabilities ✅ ALL FIXED

| # | Vulnerability | Files to Fix | Effort | Status |
|---|--------------|--------------|--------|--------|
| 1 | JWT Weak Defaults | `auth.use-cases.ts` | 30 min | ✅ DONE |
| 2 | Missing Route Authorization | `index.ts`, `*.routes.ts` | 2 hrs | ✅ DONE |
| 3 | Client ID Trust (IDOR) | `appointment.controller.ts` | 30 min | ✅ DONE |

### 🟠 BEFORE PRODUCTION - High Vulnerabilities ✅ ALL FIXED

| # | Vulnerability | Files to Fix | Effort | Status |
|---|--------------|--------------|--------|--------|
| 4 | Arbitrary Professional UserId | `professional.controller.ts` | 30 min | ✅ DONE |
| 5 | Webhook Provider Spoofing | `payment.controller.ts` | 1 hr | ✅ DONE |
| 6 | Weak Auth Rate Limiting | `index.ts`, `auth.routes.ts` | 45 min | ✅ DONE |
| 7 | Missing Payment Authorization | `payment.routes.ts` | 30 min | ✅ DONE |
| 8 | Dev Error Exposure | `error.middleware.ts` | 15 min | ✅ DONE (was already fixed) |
| 9 | CORS Misconfiguration Risk | `index.ts` | 15 min | ✅ DONE |

### 🟡 NEXT SPRINT - Medium Vulnerabilities ✅ MOSTLY FIXED (1 remaining)

| # | Vulnerability | Files to Fix | Effort | Status |
|---|--------------|--------------|--------|--------|
| 10 | No Refresh Token Rotation | `auth.use-cases.ts`, DB schema | 2 hrs | ⏳ PENDING (requires DB migration) |
| 11 | Delete Endpoints Ownership | `professional/serv/appointment controllers` | 1 hr | ✅ DONE |
| 12 | Password Complexity | `auth.controller.ts` | 30 min | ✅ DONE |
| 13 | Appointment Mass Assignment | `appointment.controller.ts` | 30 min | ✅ DONE |
| 14 | Missing Helmet CSP | `index.ts` | 30 min | ✅ DONE |

### 🟢 TECHNICAL DEBT - Low ✅ ALL FIXED

| # | Vulnerability | Files to Fix | Effort | Status |
|---|--------------|--------------|--------|--------|
| 15 | Dependabot Major Versions | `.github/dependabot.yml` | 15 min | ✅ DONE |
| 16 | CI Lint Continue-on-error | `.github/workflows/ci.yml` | 15 min | ✅ DONE |

---

## Detailed Implementation Plan

### Phase 1: Critical Fixes (Immediate)

#### 1.1 Fix JWT Weak Defaults
**File**: `src/application/use-cases/auth.use-cases.ts`
- Remove fallback defaults for `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Throw descriptive error if env vars not set
- Add validation on application startup

#### 1.2 Add Route Authorization Middleware
**Files**: 
- `src/index.ts` - Apply authorize middleware to routes
- `src/presentation/routes/appointment.routes.ts` - Add ownership checks
- `src/presentation/routes/professional.routes.ts` - Restrict to ADMIN/PROFESSIONAL
- `src/presentation/routes/service.routes.ts` - Restrict write to ADMIN
- `src/presentation/routes/payment.routes.ts` - Add role checks for mutations

**New middleware needed**: `src/presentation/middleware/authorize.middleware.ts` (already exists)

#### 1.3 Fix Client ID Trust in Appointment Creation
**File**: `src/presentation/controllers/appointment.controller.ts`
- Override `clientId` with authenticated user's ID
- Remove `clientId` from create schema

---

### Phase 2: High Fixes (Before Production)

#### 2.1 Fix Professional UserId Assignment
**File**: `src/presentation/controllers/professional.controller.ts`
- Bind `userId` to authenticated user
- Remove `userId` from create schema

#### 2.2 Fix Webhook Provider Spoofing
**File**: `src/presentation/controllers/payment.controller.ts`
- Create provider allowlist: `['stripe', 'mercado_pago']`
- Reject unknown providers early
- Ensure generic path also requires signature verification
- Validate webhook provider header against allowlist

#### 2.3 Add Auth Rate Limiting
**Files**:
- `src/index.ts` - Create stricter limiter for auth endpoints
- `src/presentation/routes/auth.routes.ts` - Apply to login/register/refresh

#### 2.4 Add Payment Authorization
**File**: `src/presentation/routes/payment.routes.ts`
- Add `authorize('ADMIN')` for process/refund/delete
- Keep webhook public but with signature verification

#### 2.5 Fix Error Handler Stack Traces
**File**: `src/presentation/middleware/error.middleware.ts`
- Never expose stack traces to clients
- Use generic error messages even in development
- Log full details server-side only

#### 2.6 Fix CORS Configuration
**File**: `src/index.ts`
- Validate CORS_ORIGIN against allowlist
- Never allow `*` with credentials: true
- Add origin validation function

---

### Phase 3: Medium Fixes (Next Sprint)

#### 3.1 Implement Refresh Token Rotation
**Files**:
- `src/application/use-cases/auth.use-cases.ts` - New rotation logic
- Prisma schema - Add refresh token storage (hashed)
- `src/domain/entities/user.entity.ts` - Add refresh token fields

#### 3.2 Add Ownership Checks to Delete Endpoints
**Files**:
- `src/presentation/controllers/professional.controller.ts`
- `src/presentation/controllers/service.controller.ts`
- `src/presentation/controllers/appointment.controller.ts`
- Corresponding use-cases

#### 3.3 Strengthen Password Requirements
**File**: `src/presentation/controllers/auth.controller.ts`
- Add regex for uppercase, lowercase, number, special char
- Min 12 characters

#### 3.4 Fix Appointment Mass Assignment
**File**: `src/presentation/controllers/appointment.controller.ts`
- Remove `clientId`, `professionalId`, `serviceId` from update schema
- Only allow: `date`, `time`, `status`, `notes`

#### 3.5 Add Helmet CSP
**File**: `src/index.ts`
- Configure Content Security Policy
- Add HSTS, Referrer Policy, etc.

---

### Phase 4: Low/Technical Debt

#### 4.1 Update Dependabot for Major Versions
**File**: `.github/dependabot.yml`
- Allow major updates for security-critical packages
- Or add manual review process

#### 4.2 Fix CI Lint Configuration
**File**: `.github/workflows/ci.yml`
- Remove `continue-on-error: true` for ESLint
- Make lint a required check

---

## Testing Strategy

### For Each Fix:
1. **Unit Tests** - Verify authorization logic
2. **Integration Tests** - Test endpoints with various roles
3. **Negative Tests** - Verify 403/401 responses for unauthorized access
4. **Regression Tests** - Ensure existing functionality works

### Test Scenarios to Add:
- JWT secret validation on startup
- Role-based access control for all mutating endpoints
- IDOR attempts (accessing other users' resources)
- Webhook provider spoofing attempts
- Auth rate limiting enforcement
- Refresh token rotation flow
- Password complexity validation

---

## Rollback Plan
If any fix breaks functionality:
1. Revert specific commit
2. Hotfix in separate branch
3. Re-deploy after verification

---

## Success Criteria
- [x] 0 Critical vulnerabilities
- [x] 0 High vulnerabilities  
- [x] All endpoints have proper authorization
- [x] No IDOR vulnerabilities
- [x] JWT secrets enforced in production
- [x] Rate limiting on auth endpoints
- [x] No stack trace exposure
- [x] CORS properly configured
- [x] All tests passing (255 unit + integration + e2e)
- [x] CI/CD pipeline passes with strict linting
- [ ] Refresh token rotation implemented (requires DB migration)

## Remaining Work
The only remaining security improvement is **Refresh Token Rotation** (Medium priority), which requires:
1. Prisma schema migration to add `refreshTokenHash` field to User model
2. Implementation of token rotation logic in `auth.use-cases.ts` (invalidate old refresh token on use, issue new one)
3. Secure storage of hashed refresh tokens (bcrypt/argon2)

This is tracked as a separate task for the next sprint.
# 🏗️ MyHome Architecture Diagram

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MyHome SaaS Platform                                │
└─────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════╗
║                              CLIENT SIDE (Browser)                           ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║                                                                               ║
║  ┌──────────────────────┐       ┌──────────────────────┐                     ║
║  │   Next.js App (SSR)  │       │   React Components   │                     ║
║  │  - Landing page      │◄─────►│  - Login/Register    │                     ║
║  │  - Auth pages        │       │  - Dashboard         │                     ║
║  │  - Dashboard         │       │  - Forms & tables    │                     ║
║  └──────────────────────┘       └──────────────────────┘                     ║
║           │                               ▲                                  ║
║           │                               │                                  ║
║           │            ┌──────────────────┼──────────────────┐               ║
║           │            │                  │                  │               ║
║           ▼            ▼                  ▼                  ▼               ║
║  ┌────────────────────────────────────────────────────────────────┐         ║
║  │              Zustand State Management (zustand)                │         ║
║  │  - AuthStore: (user, tokens, isAuthenticated)                 │         ║
║  │  - UIStore: (theme, sidebar, notifications)                   │         ║
║  │  - localStorage persistence                                   │         ║
║  └────────────────────────────────────────────────────────────────┘         ║
║           │                                                                  ║
║           │                                                                  ║
║           ▼                                                                  ║
║  ┌────────────────────────────────────────────────────────────────┐         ║
║  │        Axios HTTP Client (api.ts + interceptors)               │         ║
║  │  ┌────────────────────────────────────────────────────────┐   │         ║
║  │  │ Request Interceptor:  Inject JWT in Authorization    │   │         ║
║  │  │ Response Interceptor: Auto-refresh on 401             │   │         ║
║  │  │ Error Handler:        Show toast on error             │   │         ║
║  │  └────────────────────────────────────────────────────────┘   │         ║
║  └────────────────────────────────────────────────────────────────┘         ║
║                                    │                                         ║
║                      ┌─────────────┼─────────────┐                           ║
║                      │             │             │                           ║
║                      ▼             ▼             ▼                           ║
║           ┌──────────────────────────────────────────────┐                   ║
║           │  HTTPS/TLS encrypted communication           │                   ║
║           │  (All requests must include valid JWT)       │                   ║
║           └──────────────────────────────────────────────┘                   ║
╚═══════════════════════════════════════════════════════════════════════════════╝
                                      │
                                      │ HTTP/REST
                                      │
        ┌─────────────────────────────▼──────────────────────────────┐
        │                  API GATEWAY LAYER                         │
        │  (CORS, Rate Limiting, Request Logging)                   │
        └─────────────────────────────┬──────────────────────────────┘
                                      │
╔═════════════════════════════════════▼══════════════════════════════════════╗
║                            BACKEND API SERVER (Express.js)                ║
╠═════════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║  ┌──────────────────────────────────┐  ┌──────────────────────────────┐  ║
║  │   Middleware Chain               │  │   Route Handlers             │  ║
║  │  1. Helmet (Security Headers)   │  │  - /api/auth/register       │  ║
║  │  2. CORS (Origin Whitelist)     │  │  - /api/auth/login          │  ║
║  │  3. JSON Parsing                 │  │  - /api/auth/refresh-token  │  ║
║  │  4. Request Logging (Winston)    │  │  - /api/test-protected      │  ║
║  │  5. verifyToken (JWT)            │  │  - GET /health              │  ║
║  │  6. rowLevelSecurity (Org RLS)   │  │                             │  ║
║  │  7. Global Error Handler         │  │  (Phase 2: renewals, members)   ║
║  │  8. 404 Not Found               │  │  (Phase 5: tasks, docs)     │  ║
║  └──────────────────────────────────┘  └──────────────────────────────┘  ║
║           │                                         │                      ║
║           │                                         ▼                      ║
║           │                             ┌──────────────────────────┐       ║
║           │                             │   Services Layer         │       ║
║           │                             │  - authService           │       ║
║           │                             │  - AI modules (Phase 3)  │       ║
║           │                             │  - emailService (Phase 5)│       ║
║           │                             │  - documentService       │       ║
║           │                             └──────────────────────────┘       ║
║           │                                         │                      ║
║           │                                         ▼                      ║
║           │                             ┌──────────────────────────┐       ║
║           │                             │  Validators (Joi)        │       ║
║           │                             │  - Input validation      │       ║
║           │                             │  - Error messages        │       ║
║           │                             └──────────────────────────┘       ║
║           │                                         │                      ║
║           └─────────────────────────────┬───────────┘                      ║
║                                         │                                  ║
║                                         ▼                                  ║
║                       ┌──────────────────────────────┐                     ║
║                       │   ORM Layer (Sequelize)      │                     ║
║                       │  - Query builder             │                     ║
║                       │  - Automatic RLS filtering   │                     ║
║                       │  - Transaction support       │                     ║
║                       │  - Connection pooling        │                     ║
║                       └──────────────────────────────┘                     ║
║                                         │                                  ║
║                   ┌─────────────────────┼─────────────────────┐            ║
║                   │                     │                     │            ║
║                   ▼                     ▼                     ▼            ║
║  ┌─────────────────────────┐ ┌────────────────────┐ ┌─────────────────┐   ║
║  │   PostgreSQL 15         │ │   Redis 7          │ │  Back workers   │   ║
║  │  (Primary Database)     │ │  (Caching + Queue) │ │  (Phase 5)      │   ║
║  │                         │ │                    │ │                 │   ║
║  │  12 Tables:            │ │  Session cache     │ │  - Risk scoring │   ║
║  │  - Organizations ◄─────┼──────────────────────┼──► - Cash forecast │   ║
║  │  - Users               │ │  Job queue (Bull)  │ │  - Compliance   │   ║
║  │  - Members             │ │                    │ │  - Document proc│   ║
║  │  - Renewals ◄──────────┼──────────────────────┼──► - Reminders    │   ║
║  │  - Documents           │ │  Pub/Sub (Future)  │ │                 │   ║
║  │  - Tasks               │ │                    │ │  node-cron      │   ║
║  │  - Notifications       │ │                    │ │  scheduling     │   ║
║  │  - RiskScores          │ └────────────────────┘ └─────────────────┘   ║
║  │  - CashPressure        │                                               ║
║  │  - Behavior Predictions│                                               ║
║  │  - ResilienceScores    │                                               ║
║  │  - AuditLog            │                                               ║
║  │                         │                                               ║
║  │  RLS Enforced:         │                                               ║
║  │  Every query filters   │                                               ║
║  │  WHERE org_id = :user  │                                               ║
║  │                         │                                               ║
║  └─────────────────────────┘                                               ║
║                                                                            ║
╚═════════════════════════════════════════════════════════════════════════════╝

┌───────────────────────────────────────────────────────────────────────────┐
│                          SECURITY LAYERS                                 │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  Layer 1: Transport Security                                             │
│  ✅ HTTPS/TLS 1.3 (prevents man-in-the-middle)                          │
│  ✅ Secure cookies (httpOnly for refresh token)                          │
│                                                                            │
│  Layer 2: Authentication                                                 │
│  ✅ JWT with RS256 signature (verify token integrity)                    │
│  ✅ bcrypt password hashing (10 rounds)                                  │
│  ✅ Refresh token rotation (new token with each refresh)                 │
│                                                                            │
│  Layer 3: Authorization                                                  │
│  ✅ Role-Based Access Control (RBAC)                                     │
│  ✅ Row-Level Security (org isolation at middleware + DB)                │
│  ✅ verifyOrgOwnership() on every resource endpoint                      │
│                                                                            │
│  Layer 4: Data Protection                                                │
│  ✅ AES-256-GCM encryption for sensitive fields                          │
│  ✅ JSONB audit trail for compliance                                     │
│  ✅ Soft deletes (never actually deleted)                                │
│                                                                            │
│  Layer 5: Input Validation                                               │
│  ✅ Joi schemas on all endpoints                                         │
│  ✅ SQL injection prevention (Sequelize prepared statements)             │
│  ✅ XSS prevention (React auto-escapes, DOMPurify for HTML)              │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│                        DATA FLOW EXAMPLE                                  │
│              User Registration → Organization Created                     │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  1. User clicks "Register" on Frontend                                   │
│     └─ Submits: {email, password, firstName, lastName, orgName}          │
│                                                                            │
│  2. Frontend axios sends POST to /api/auth/register                      │
│     └─ TLS encrypted, JSON payload                                        │
│                                                                            │
│  3. Backend: Middleware chain processes request                          │
│     └─ Helmet: Add security headers                                       │
│     └─ CORS: Check origin whitelist                                       │
│     └─ JSON parser: Parse body                                            │
│     └─ Error handler: Wrap in try/catch                                   │
│                                                                            │
│  4. Backend: Route handler (register endpoint)                           │
│     └─ Validate input (Joi schema)                                        │
│     └─ Check if email already exists (SQL query)                          │
│     └─ Hash password with bcrypt                                          │
│     └─ Create Organization record                                         │
│     └─ Create User record (with org reference)                            │
│     └─ Audit log: Log user creation                                       │
│                                                                            │
│  5. Backend: Generate JWT tokens                                         │
│     └─ Access token: 15 min expiration                                    │
│     └─ Refresh token: 7 day expiration                                    │
│                                                                            │
│  6. Backend: Send response to frontend (HTTPS)                           │
│     ├─ {user: {...}, tokens: {accessToken, refreshToken}}               │
│     └─ Frontend sets cookie: refreshToken (httpOnly)                      │
│                                                                            │
│  7. Frontend: Store in Zustand (localStorage)                            │
│     └─ user: { id, email, firstName, role, organizationId }             │
│     └─ accessToken: "eyJh..."                                             │
│     └─ isAuthenticated: true                                              │
│                                                                            │
│  8. Frontend: Auto-redirect to /dashboard                                │
│     └─ Protected route receives authenticated user                        │
│                                                                            │
│  9. Dashboard loads, axios adds JWT header                               │
│     └─ Authorization: "Bearer eyJh..."                                    │
│     └─ Request gets org context from JWT                                  │
│     └─ Backend verifyToken middleware validates signature                 │
│     └─ rowLevelSecurityMiddleware injects organizationId                  │
│     └─ All queries automatically filtered by org                          │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

## Request/Response Cycle

### Successful Request
```
Frontend                              Backend
  │                                      │
  ├─ POST /api/auth/login ─────────────►│
  │  (JWT in Storage)                   │
  │   - email: user@example.com         │─ Validate input
  │   - password: ••••                  │
  │                                      │─ Find user in DB
  │                                      │
  │                                      │─ Verify password
  │                                      │
  │                                      │─ Generate tokens
  │                                      │
  │◄───────────── JSON Response ────────┤
  │  {                                   │
  │    success: true,                   │
  │    data: {                          │
  │      user: { ... },                 │
  │      tokens: {                      │
  │        accessToken: "jwt...",       │
  │        refreshToken: "jwt..."       │
  │      }                              │
  │    }                                │
  │  }                                  │
  │                                      │
  ├─ Save tokens to Store               │
  ├─ Auto-redirect to /dashboard        │
  │                                      │
```

### Protected Request with Auto-Refresh
```
Frontend                              Backend
  │                                      │
  ├─ GET /api/test-protected ─────────►│
  │  Header: Authorization: Bearer ... │
  │   (access token expired)            │
  │                                      │
  │                                      │─ Verify token
  │                                      │
  │                                      │─ Token EXPIRED
  │◄───── 401 UNAUTHORIZED ────────────┤
  │                                      │
  ├─ Axios interceptor detects 401      │
  │ ├─ POST /api/auth/refresh-token ──►│
  │ │  (refresh token valid)            │
  │ │                                    │─ Create new access token
  │ │                                    │
  │ │◄─ New tokens ──────────────────────┤
  │ │                                    │
  │ ├─ Update tokens in store           │
  │ ├─ Retry original request ─────────►│
  │ │  (with new valid token)           │
  │ │                                    │─ rowLevelSecurity middleware
  │ │                                    │─ Extract org from JWT
  │ │                                    │─ Inject organizationId
  │ │                                    │
  │ │                                    │─ Execute handler
  │ │                                    │─ WHERE org_id = user_org
  │ │                                    │
  │ │◄─────────200 OK ──────────────────┤
  │ │                                    │
  │ └─ Success!                          │
  │                                      │
```

---

## Phase Progression

```
Phase 1: ███████████████████████ 100% DONE ✅
│         Foundation & Auth
│
Phase 2: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         Renewals & Members Management
│         (API endpoints + frontend UI)
│
Phase 3: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         AI Modules (Risk, Cash, Compliance, Extraction)
│         (Background workers)
│
Phase 4: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         Dashboard Visualizations
│         (Charts, heatmaps, simulations)
│
Phase 5: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         Notifications & Tasks
│         (Email system, job queues)
│
Phase 6: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         Security & Testing
│         (Audit, 75% coverage, performance)
│
Phase 7: ░░░░░░░░░░░░░░░░░░░░░░   0% TODO
│         Production Deployment
│         (Docker on VPS, monitoring, SSL)
```

---

## Technology Stack Map

```
                          Frontend Layer
                    ╔═══════════════════════╗
      User          ║   Next.js 14          ║
      Browser   ───►║   React 18            ║
                    ║   TypeScript           ║
                    ║   TailwindCSS          ║
                    ║   Zustand (state)     ║
                    ║   Axios (HTTP)        ║
                    ╚═══════════════════════╝

      ┌───────────────────────────────────────────────────┐
      │         HTTPS/TLS Encrypted Connection          │
      └───────────────────────────────────────────────────┘

                       Backend Layer
                    ╔═══════════════════════╗
                    ║   Express.js          ║
                    ║   Node.js 18          ║
                    ║   Middleware Chain    ║
      API       ───►║   - Helmet (security) ║
      Server        ║   - CORS              ║
                    ║   - JWT verification  ║
                    ║   - RLS enforcement   ║
                    ║   - Error handling    ║
                    ╚═══════════════════════╝

      ┌───────────────────────────────────────────────────┐
      │    Connection Pooling & Query Building           │
      │            Sequelize ORM                         │
      └───────────────────────────────────────────────────┘

                       Data Layer
      ┌──────────────────┐  ┌──────────────────┐
      │  PostgreSQL 15   │  │   Redis 7        │
      │                  │  │                  │
      │  12 Tables with  │  │  Session Cache   │
      │  - RLS           │  │  Job Queue (Bull)│
      │  - Indexes       │  │  Pub/Sub         │
      │  - Relationships │  │                  │
      │  - Audit Trail   │  │                  │
      └──────────────────┘  └──────────────────┘

                    Background Workers
      ┌──────────────────────────────────────────┐
      │          node-cron + Bull Queue          │
      │  - Risk scoring (daily)                 │
      │  - Cash forecasting (weekly)            │
      │  - Compliance checks (daily)            │
      │  - Document processing (on-demand)     │
      │  - Email reminders (daily)              │
      └──────────────────────────────────────────┘
```

---

**This architecture ensures:**
- ✅ **Scalability** - Can handle thousands of households
- ✅ **Security** - Multi-layered (auth, RLS, encryption)
- ✅ **Performance** - Connection pooling, caching, indexing
- ✅ **Reliability** - Error handling, audit trail, backups
- ✅ **Maintainability** - Clean separation of concerns

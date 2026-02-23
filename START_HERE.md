# 🚀 START HERE - MyHome MVP Project

Welcome to MyHome - AI Family CFO & Household Risk Intelligence Platform!

This file will guide you through what's been built and how to get started.

---

## 📚 Documentation Index

Read these files in order to understand the project:

### Quick Start (5 minutes)
1. **[README.md](./README.md)** ← START HERE
   - Project overview
   - Quick start instructions
   - Tech stack summary

### Understanding the Code (30 minutes)
2. **[EXPLORATION_GUIDE.md](./EXPLORATION_GUIDE.md)**
   - Quick file reference
   - Key concepts explained
   - Testing examples

3. **[ARCHITECTURE.md](./ARCHITECTURE.md)**
   - System flow diagrams
   - Security layers
   - Data flow examples

### Detailed Implementation
4. **[PHASE_1_COMPLETE.md](./PHASE_1_COMPLETE.md)**
   - What's been built
   - Security implementation
   - Edge cases handled
   - Phase 2 roadmap

### Backend Details
5. **[myhome-backend/README.md](./myhome-backend/README.md)**
   - Backend setup
   - Database schema
   - API endpoint descriptions
   - Development workflow

### Frontend Details
6. **[myhome-frontend/README.md](./myhome-frontend/README.md)**
   - Frontend setup
   - Component patterns
   - State management
   - Development workflow

---

## 🎯 Getting Started (15 minutes)

### Step 1: Install Docker Desktop
Docker is the easiest way to run everything. Install it for your OS:

**macOS** (recommended):
```bash
brew install --cask docker
# Or download: https://www.docker.com/products/docker-desktop
```

**Windows/Linux**: Download from https://www.docker.com/products/docker-desktop

### Step 2: Start All Services
```bash
cd /Users/emayan/Desktop/Desktop/Saas/MyHome
docker compose up --build
```

**First run**: 3-5 minutes (builds images)
**Subsequent runs**: 10 seconds (startup only)

### Step 3: Test in Browser
- **Frontend**: http://localhost:3000
- **Backend Health**: http://localhost:3001/health

### Step 4: Create an Account
1. Go to http://localhost:3000
2. Click "Get Started"
3. Register with:
   - Email: test@example.com
   - Password: Password123
   - Name: John Doe
   - Household: Test Org
4. Should redirect to dashboard with KPI cards

### Step 5: Explore the API
```bash
# See EXPLORATION_GUIDE.md for detailed curl commands

# Quick test
curl http://localhost:3001/health
# Output: {"status":"ok","timestamp":"..."}
```

---

## 📁 Project Structure

```
MyHome/
├── README.md ← Main project overview
├── START_HERE.md ← This file
├── PHASE_1_COMPLETE.md ← Completion details
├── EXPLORATION_GUIDE.md ← Code navigation
├── ARCHITECTURE.md ← System design diagrams
│
├── myhome-backend/ ← Express API Server
│   ├── src/
│   │   ├── index.js ← Main Express app
│   │   ├── config/ ← Database, logger, constants
│   │   ├── middleware/ ← Auth, RLS, error handling
│   │   ├── models/ ← 12 database models
│   │   ├── routes/ ← API endpoints (expand in Phase 2)
│   │   ├── services/ ← Business logic (AI modules in Phase 3)
│   │   └── workers/ ← Background jobs (Phase 5)
│   ├── package.json ← Dependencies
│   ├── Dockerfile ← Production image
│   ├── .env.example ← Configuration template
│   └── README.md ← Backend setup guide
│
├── myhome-frontend/ ← Next.js Web App
│   ├── src/
│   │   ├── app/ ← Pages (landing, login, dash board)
│   │   ├── services/ ← API client
│   │   ├── store/ ← Zustand state
│   │   ├── types/ ← TypeScript interfaces
│   │   ├── styles/ ← TailwindCSS + globals
│   │   └── components/ ← React components (expand in Phase 2)
│   ├── package.json ← Dependencies
│   ├── Dockerfile ← Production image
│   ├── .env.example ← Configuration template
│   └── README.md ← Frontend setup guide
│
└── docker-compose.yml ← One-command startup
```

---

## 🔐 What's Secured

✅ **Authentication**
- JWT tokens with refresh flow
- bcrypt password hashing
- Session management

✅ **Multi-Tenancy**
- Row-level security (org isolation)
- Automatic query filtering
- No cross-org data access possible

✅ **Transport**
- HTTPS/TLS ready (just needs certificate)
- CORS whitelist

✅ **Input Validation**
- Joi schema validation
- SQL injection prevention
- XSS prevention

---

## 🧪 Common Test Scenarios

### Scenario 1: Register & Login
```bash
# 1. Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"SecurePass123",
    "firstName":"John",
    "lastName":"Doe",
    "organizationName":"My Household"
  }'

# 2. Login (copy accessToken from response)
TOKEN=$(curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123"}' \
  | jq -r '.data.tokens.accessToken')

# 3. Use token on protected endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/test-protected
```

### Scenario 2: Multi-Org Isolation Test
```bash
# 1. Create Org A (user john@example.com)
# 2. Create Org B (user jane@example.com, different account)
# 3. Try to access Org A data with Org B's JWT token
#    → Should get 403 FORBIDDEN
# 4. Check AuditLog in database (failed attempt logged)
```

### Scenario 3: Token Expiration
```bash
# 1. Get tokens
TOKEN=$(curl -X POST http://localhost:3001/api/auth/login ...)

# 2. Wait 15 minutes (access token expires)
sleep 900

# 3. Call API with expired token
# 4. Frontend axios interceptor auto-refreshes
# 5. Request succeeds transparently (user sees no interruption)
```

---

## 🎓 Key Learning Outcomes

After exploring this code, you'll understand:

1. **Multi-Tenant Architecture**
   - How to isolate organizations at DB + app layer
   - Row-level security patterns
   - Tenant context injection

2. **JWT Authentication**
   - Token generation and validation
   - Refresh token patterns
   - Middleware enforcement

3. **Express.js Patterns**
   - Middleware chains
   - Error handling
   - Route organization

4. **Next.js App Router**
   - Protected routes
   - Client components
   - API integration

5. **Database Design**
   - Relationships and indexing
   - JSONB for flexibility
   - Audit trails

6. **State Management**
   - Zustand for simplicity
   - localStorage persistence
   - Context patterns

---

## ❓ Common Questions

**Q: Where is the database?**
A: PostgreSQL runs in a Docker container. When you run `docker compose up`, it automatically creates and populates the database.

**Q: How do I connect to the database?**
A: 
```bash
psql -h localhost -U myhome_dev -d myhome_dev
# Password: myhome_dev_password
```

**Q: Can I deploy this right now?**
A: Yes! The core infrastructure is production-ready. You'd add AI modules and notifications, then deploy with Docker on your Hostinger VPS.

**Q: Where do I add new features?**
A: Follow these patterns:
- New API endpoint → `myhome-backend/src/routes/`
- New component → `myhome-frontend/src/components/`
- New service (AI/notifications) → `myhome-backend/src/services/`
- New background job → `myhome-backend/src/workers/`

**Q: What's Phase 2?**
A: Renewals management (CRUD endpoints) + Members management. Just copy the auth pattern!

---

## 🚀 Next Steps

1. **Install Docker Desktop** (5 min)
2. **Run `docker compose up`** (3-5 min first time)
3. **Test registration flow** (2 min)
4. **Explore the code** (30 min)
   - Read EXPLORATION_GUIDE.md
   - Review backend/src/index.js
   - Review myhome-backend/src/models/index.js
5. **When ready for Phase 2**: Follow the Renewals pattern in PHASE_1_COMPLETE.md

---

## 📞 Quick Reference

### Useful Commands
```bash
# Start services
docker compose up

# View logs
docker compose logs backend    # Backend logs
docker compose logs frontend   # Frontend logs
docker compose logs postgres   # Database logs

# Connect to database
psql -h localhost -U myhome_dev -d myhome_dev

# Stop services
docker compose down

# Clean everything
docker compose down -v
```

### Default Credentials
- **Database** (PostgreSQL)
  - User: `myhome_dev`
  - Password: `myhome_dev_password`
  - Database: `myhome_dev`
- **Test Account** (once created)
  - Email: `test@example.com`
  - Password: `Password123`

---

## 📖 Learning Path

**Beginner** (understand what it does):
1. README.md
2. EXPLORATION_GUIDE.md
3. Browse frontend pages in browser

**Intermediate** (understand how it works):
1. ARCHITECTURE.md
2. myhome-backend/src/index.js
3. myhome-backend/src/models/index.js
4. myhome-frontend/src/services/api.ts

**Advanced** (ready to extend):
1. PHASE_1_COMPLETE.md
2. All middleware files
3. Middleware chain flow
4. Database relationships
5. Security layers

**Expert** (ready for production):
1. All documentation
2. Backend tests structure
3. Frontend component patterns
4. Deployment guide

---

## ✅ Success Checklist

After exploring, you should understand:

- [ ] How to register and login
- [ ] What JWT tokens are and why we use 2 types
- [ ] How row-level security prevents cross-org data access
- [ ] Where the 12 database tables are and what they do
- [ ] How Zustand manages auth state
- [ ] How axios interceptors auto-refresh tokens
- [ ] Where to add new API endpoints
- [ ] Where to add new UI components
- [ ] How the middleware chain works
- [ ] Why this is production-ready

---

**Questions?** Check the detailed READMEs or explore the code directly!

**Ready to extend?** Start with Phase 2 in PHASE_1_COMPLETE.md

**Let's build!** 🚀

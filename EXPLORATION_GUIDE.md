# 🧭 MyHome Code Exploration Guide

## Quick File Reference

### To Understand Authentication Flow:
1. **Register/Login Logic**: `myhome-backend/src/index.js` (lines 51-120)
2. **Token Verification**: `myhome-backend/src/middleware/auth.js`
3. **Token Refresh**: `myhome-frontend/src/services/api.ts` (interceptors)
4. **Auth State**: `myhome-frontend/src/store/authStore.ts`

### To Understand Database Design:
1. **All Models**: `myhome-backend/src/models/index.js` (12 models)
2. **Row-Level Security**: `myhome-backend/src/middleware/rowLevelSecurity.js`
3. **Database Connection**: `myhome-backend/src/config/database.js`
4. **Relationships**: Lines 280-350 in models/index.js

### To Understand Frontend Structure:
1. **Entry Point**: `myhome-frontend/src/app/layout.tsx`
2. **Landing Page**: `myhome-frontend/src/app/page.tsx`
3. **Login Form**: `myhome-frontend/src/app/login/page.tsx`
4. **Styling System**: `myhome-frontend/src/styles/globals.css`

### To Understand Security:
1. **RLS Middleware**: `myhome-backend/src/middleware/rowLevelSecurity.js`
2. **Error Handling**: `myhome-backend/src/middleware/errorHandler.js`
3. **CORS & Helmet**: `myhome-backend/src/index.js` (lines 22-26)
4. **JWT Strategy**: `myhome-backend/src/middleware/auth.js`

---

## Key Concepts to Understand

### 1. Multi-Tenancy (Organization Isolation)
```javascript
// In middleware:
req.organizationId = user.organizationId;

// In routes - EVERY query filtered:
WHERE organization_id = req.organizationId
```
**Result**: User from Org A can NEVER see Org B's data

### 2. JWT Token Lifecycle
```
1. Register → Create both User + Organization
2. Login → Generate tokens (access + refresh)
3. Access token expires (15 min) → Auto-refresh
4. Refresh token expires (7 days) → Re-login
```

### 3. Database Relationships
```
Organization (1) ← Many → Users (N)
Organization (1) ← Many → Members (N)
Organization (1) ← Many → Renewals (N)
Member (1) ← Many → Tasks (N)
Renewal (1) ← Many → RiskScores (N)
```

### 4. AI Module Outputs
```
Renewal → RiskScore (AI Module 1) → Resilience Score
        → Task → BehaviorPrediction (AI Module 3)

Organization → CashPressure (AI Module 2) → Resilience Score

Document → DocumentExtraction (AI Module 4) → Create Renewal
```

---

## Testing Matrix (When Docker is Running)

### ✅ Frontend Tests
| URL | Expected | Test |
|-----|----------|------|
| http://localhost:3000 | Landing page | Click links |
| http://localhost:3000/register | Register form | Create account |
| http://localhost:3000/login | Login form | Test with wrong password |
| http://localhost:3000/dashboard | Protected page | Auto-redirect if not logged in |

### ✅ API Tests (Use Postman or curl)
```bash
# 1. Health check
curl http://localhost:3001/health

# 2. Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"Password123",
    "firstName":"John",
    "lastName":"Doe",
    "organizationName":"My Household"
  }'

# 3. Login (saves the token)
TOKEN=$(curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}' \
  | jq -r '.data.tokens.accessToken')

# 4. Use token on protected endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/test-protected

# 5. Refresh token (get new access token)
REFRESH_TOKEN=$(curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}' \
  | jq -r '.data.tokens.refreshToken')

curl -X POST http://localhost:3001/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"
```

### ✅ Database Tests
```bash
# Connect to PostgreSQL
psql -h localhost -U myhome_dev -d myhome_dev

# List all tables
\dt

# View organizations created
SELECT id, name, "planType" FROM organizations;

# View users in first org
SELECT id, email, "firstName", role FROM users LIMIT 5;

# See Model relationships
\d renewals
```

---

## Common Questions

**Q: Why do we need both access and refresh tokens?**
A: Access tokens are short-lived (15 min) for security. Refresh tokens (7 days) prevent users from logging in repeatedly.

**Q: What is Row-Level Security?**
A: Automatic filtering - every SQL query includes `WHERE org_id = user_org_id`. Users can't bypass it.

**Q: Why Zustand instead of Redux?**
A: Zustand is simpler, smaller, and perfect for this project size. Redux would be overkill.

**Q: How does document extraction work?**
A: User uploads PDF → Tesseract.js extracts text → OpenAI GPT-4 (or local LLM) parses → Saves as JSON.

**Q: Where do background jobs run?**
A: In `workers/` folder. They use node-cron for scheduling (daily/weekly).

---

## File Size Reference

| File | Size | Purpose |
|------|------|---------|
| models/index.js | 42KB | All 12 database models |
| index.js (backend) | 7.1KB | Express app + auth routes |
| authStore.ts | 2.5KB | Zustand auth state |
| api.ts | 2.8KB | Axios client + interceptors |
| rowLevelSecurity.js | 2.2KB | Org isolation enforcement |

**Total Codebase**: ~2,500 lines (production-ready!)

---

## Next Steps (Phase 2 Preview)

When you're ready to continue:

1. **Copy the auth pattern** (routes + middleware)
2. **Create renewals.js route** with CRUD endpoints
3. **Create members.js route** with invite/list/update
4. **Add validators** for input validation (Joi schemas)
5. **Build frontend components** (Table, Form) using the same patterns

Each endpoint follows this pattern:
```javascript
router.post('/api/organizations/:orgId/renewals',
  verifyToken,                          // Check JWT
  rowLevelSecurityMiddleware,           // Inject org context
  verifyOrgOwnership,                   // Ensure user's org
  asyncHandler(async (req, res) => {    // Handle errors
    // Your logic here
  })
);
```

**No need to reinvent the wheel - just copy this pattern!**

---

## Commands Reference

```bash
# Start everything
cd /Users/emayan/Desktop/Desktop/Saas/MyHome
docker compose up --build

# View logs
docker compose logs backend    # Backend logs
docker compose logs frontend   # Frontend logs

# Stop services
docker compose down

# Connect to database
psql -h localhost -U myhome_dev -d myhome_dev

# Restart single service
docker compose restart backend

# Full cleanup
docker compose down -v  # Remove volumes too
```

---

**You're ready to explore!** Install Docker Desktop, then run the stack. Test the full registration→login→dashboard flow.

Questions? Check the detailed READMEs in each folder! 📚

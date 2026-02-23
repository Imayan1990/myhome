# MyHome Backend

AI Family CFO & Household Risk Intelligence Platform - Backend API

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+ (via Docker)
- Redis 7+ (via Docker)

### Development Setup

1. **Clone and install dependencies:**
   ```bash
   cd myhome-backend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

3. **Start services with Docker Compose:**
   ```bash
   cd ..
   docker-compose up -d
   ```

   This starts:
   - PostgreSQL on `localhost:5432`
   - Redis on `localhost:6379`
   - Backend API on `localhost:3001`

4. **Start backend in development mode:**
   ```bash
   cd myhome-backend
   npm run dev
   ```

5. **Verify it's running:**
   ```bash
   curl http://localhost:3001/health
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user and organization
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/refresh-token` - Refresh JWT tokens
- `GET /api/auth/me` - Get current user profile

### Protected Endpoints (require JWT token)
Add header: `Authorization: Bearer <access_token>`

### Test Protected Endpoint
```bash
curl -H "Authorization: Bearer <token>" http://localhost:3001/api/test-protected
```

## Project Structure

```
src/
├── config/                    # Configuration files
│   ├── database.js           # Sequelize setup
│   ├── redis.js              # Redis connection
│   ├── logger.js             # Winston logger
│   └── constants.js          # Application constants
├── middleware/               # Express middleware
│   ├── auth.js              # JWT verification
│   ├── rowLevelSecurity.js  # Multi-tenant isolation
│   └── errorHandler.js      # Error handling
├── models/                   # Database models (16 tables)
│   └── index.js             # All models and associations
├── routes/                   # API routes (to be implemented)
├── services/                 # Business logic
│   ├── ai/                  # AI modules
│   ├── notifications/       # Email/push notifications
│   └── ...
├── utils/                    # Utility functions
├── workers/                  # Background jobs
├── validators/              # Input validation schemas
├── scripts/                  # Database migrations, seeding
└── index.js                 # Express app entry point
```

## Database Schema

### 12 Core Tables

1. **Organizations** - Multi-tenant organization/household
2. **Users** - App users with role-based access
3. **Members** - Household members being tracked
4. **Renewals** - Insurance/subscription renewals
5. **Documents** - Uploaded documents (PDFs)
6. **RiskScores** - AI Module 1: Renewal risk calculations
7. **CashPressure** - AI Module 2: Cash forecasting
8. **BehaviorPredictions** - AI Module 3: Task compliance predictions
9. **ResilienceScores** - Aggregate resilience metric
10. **Tasks** - Action items assigned to members
11. **Notifications** - Email/push notification queue
12. **AuditLog** - Compliance audit trail

### Row-Level Security

All tables include `organizationId` for automatic data isolation. The `rowLevelSecurityMiddleware` ensures users only see their organization's data.

## Authentication & Security

### JWT Strategy

- **Access Token** (15 min): Used for API calls
- **Refresh Token** (7 days): Secure HTTP-only cookie for token refresh
- **Password Hashing**: bcrypt (10 rounds)

### Multi-Tenant Isolation

- Every SQL query automatically filtered by `organizationId`
- RLS middleware injects org context from JWT
- Audit trail logs all data modifications

### Security Headers

- HELMET.js enabled for HTTP security headers
- CORS configured for frontend origin only
- Rate limiting: 100 req/min per user, 1000 req/min per org

## AI Modules (To Be Implemented)

### 1. Renewal Risk Scoring (`src/services/ai/renewalRiskScoring.js`)
```
Input: renewal_cost, due_date, household_income, completion_history
Output: riskScore (0-100), riskLevel (low/medium/high/critical)
Calculation: Weighted formula (renewal cost %, due date proximity, income pressure, completion rate)
```

### 2. Cash Pressure Forecast (`src/services/ai/cashPressureForecast.js`)
```
Input: monthly income, expenses, upcoming renewals, emergency fund
Output: 12-month cash projection, emergency_fund_runway, liability_%
Workers: Run weekly on Monday 06:00 UTC
```

### 3. Behavioral Compliance Prediction (`src/services/ai/compliancePrediction.js`)
```
Input: member task history, role, task frequency, completion lag
Output: missProbability (0-1), recommendedActions
Workers: Run daily at 09:00 UTC
```

### 4. Document NLP Extraction (`src/services/ai/documentExtraction.js`)
```
Input: PDF document
Output: JSON { expiry_date, premium_amount, coverage_type, policy_number, provider }
Pipeline: Upload → OCR (Tesseract.js) → Parse (Local LLM or OpenAI) → Extract
Workers: On-demand queue
```

## Background Workers

Located in `src/workers/`, runs on Node-Cron:

1. **Risk Scoring Worker** - Daily @ 02:00 UTC
2. **Cash Forecast Worker** - Weekly @ Monday 06:00 UTC
3. **Compliance Check Worker** - Daily @ 09:00 UTC
4. **Reminder Worker** - Daily @ 09:00 UTC
5. **Document Processing Worker** - On-demand queue

## Dependencies

### Core
- `express` (4.18) - Web framework
- `sequelize` (6.35) - ORM for PostgreSQL
- `pg` (8.11) - PostgreSQL driver
- `redis` (4.6) - Caching & job queue
- `jsonwebtoken` (9.0) - JWT generation/verification
- `bcrypt` (5.1) - Password hashing
- `redis` (4.6) - Job queue
- `bull` (4.11) - Redis-backed job queue

### AI/ML
- `tesseract.js` (4.0) - OCR for documents
- `pdf-parse` (1.1) - PDF text extraction
- `sharp` (0.33) - Image processing

### Utilities
- `joi` (17.11) - Input validation
- `winston` (3.11) - Structured logging
- `helmet` (7.1) - HTTP security headers
- `cors` (2.8) - CORS middleware
- `dotenv` (16.3) - Environment variables

### Development
- `jest` (29.7) - Testing framework
- `supertest` (6.3) - HTTP assertion library
- `prettier` & `eslint` - Code formatting & linting

## Environment Variables

```env
# Application
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=myhome_dev
DB_PASSWORD=myhome_dev_password
DB_NAME=myhome_dev

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-min-32-chars
JWT_REFRESH_SECRET=your-secret-min-32-chars
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-app-password

# Logging
LOG_LEVEL=debug
```

## Development Workflow

### 1. Adding a New Endpoint

Create route file: `src/routes/example.js`
```javascript
import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { rowLevelSecurityMiddleware, verifyOrgOwnership } from '../middleware/rowLevelSecurity.js';

const router = express.Router();

router.get(
  '/api/organizations/:orgId/example',
  verifyToken,
  rowLevelSecurityMiddleware,
  verifyOrgOwnership,
  async (req, res) => {
    // Your handler
  }
);

export default router;
```

### 2. Error Handling

The `asyncHandler` wrapper catches Promise rejections:
```javascript
router.get('/path', asyncHandler(async (req, res) => {
  throw new Error('NOT_FOUND: Resource not found');
  // Automatically caught and formatted as 404 JSON response
}));
```

### 3. Audit Logging

Automatic logging of all data modifications:
```javascript
await req.auditLog(
  req.userId,
  req.organizationId,
  'Renewal',
  renewalId,
  'create',
  { renewal data }
);
```

## Testing

### Run All Tests
```bash
npm run test
```

### Run with Coverage
```bash
npm run test:coverage
```

### Run Specific Test
```bash
npm test -- renewalRiskScoring.test.js
```

## Deployment

### Docker Build
```bash
docker build -t myhome-backend:latest .
```

### Production Environment Variables
```env
NODE_ENV=production
DB_HOST=prod-db.example.com
REDIS_URL=redis://prod-redis:6379
JWT_SECRET=<generate-secure-random-string>
...
```

### Deploy to Hostinger VPS
1. SSH into VPS
2. Clone repository
3. Set production `.env`
4. Run with Docker Compose or PM2:
   ```bash
   pm2 start src/index.js --name "myhome-api"
   ```

## Monitoring & Logging

### Logs

- Console output in development
- File logs: `logs/combined.log` (all) & `logs/error.log` (errors only)
- Log level controlled by `LOG_LEVEL` env var

### Health Check
```bash
curl http://localhost:3001/health
# { "status": "ok", "timestamp": "2024-02-23T..." }
```

## Next Steps

1. **Implement AI Modules** - Risk scoring, cash forecasting, compliance prediction, document extraction
2. **Add API Endpoints** - Renewals, members, documents, tasks, notifications
3. **Implement Email Service** - Nodemailer + Handlebars templates
4. **Add Background Workers** - Scheduled tasks and job queue
5. **Write Tests** - Unit, integration, and E2E tests (75%+ coverage target)
6. **Security Audit** - Rate limiting, encryption, RBAC enforcement
7. **Deploy to VPS** - Docker setup on Hostinger

## Support & Documentation

- Database Schema: See `docs/database-schema.md`
- API Docs: See `backend/openapi.yml` (coming soon)
- System Design: See `docs/system-design.md`

---

**Version**: 1.0.0
**Last Updated**: February 23, 2024
**Author**: MyHome Team
**License**: MIT

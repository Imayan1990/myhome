# MyHome Frontend

Next.js 14 + React 18 + TailwindCSS Frontend for MyHome Platform

## Quick Start

### Prerequisites

- Node.js 18+
- Backend running on `http://localhost:3001`

### Development Setup

1. **Install dependencies:**
   ```bash
   cd myhome-frontend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

## Project Structure

```
src/
├── app/                           # Next.js App Router pages
│   ├── layout.tsx                # Root layout with metadata
│   ├── page.tsx                  # Landing/home page
│   ├── login/page.tsx            # Login page
│   ├── register/page.tsx         # Registration page
│   └── dashboard/                # Protected dashboard routes
│       ├── page.tsx              # Main dashboard
│       ├── renewals/page.tsx     # Renewal management
│       ├── members/page.tsx      # Member management
│       ├── documents/page.tsx    # Document upload/extraction
│       ├── tasks/page.tsx        # Task management
│       ├── insights/page.tsx     # AI insights & analytics
│       ├── cash-simulator/page.tsx  # What-if scenario tool
│       └── settings/page.tsx     # User & org settings
├── components/                    # Reusable React components
│   ├── common/                   # Common UI components
│   ├── dashboard/                # Dashboard-specific components
│   ├── renewals/                 # Renewal management components
│   ├── documents/                # Document upload/display
│   ├── tasks/                    # Task components
│   └── layouts/                  # Layout components (Sidebar, Header)
├── hooks/                        # Custom React hooks
│   ├── useAuth.ts               # Auth state management
│   ├── useApi.ts                # API call wrapper
│   ├── useNotification.ts       # Toast notifications
│   └── ...
├── services/                     # API client services
│   ├── api.ts                   # Axios instance + interceptors
│   ├── auth.service.ts          # Auth API calls
│   ├── renewals.service.ts      # Renewal API calls
│   ├── insights.service.ts      # AI insights API calls
│   └── ...
├── store/                        # Zustand state management
│   ├── authStore.ts             # Authentication state
│   ├── organizationStore.ts     # Organization/household state
│   ├── uiStore.ts               # UI state (theme, sidebar)
│   └── ...
├── types/                        # TypeScript interfaces
│   └── index.ts                 # All type definitions
├── utils/                        # Utility functions
│   ├── dateFormatters.ts        # Date formatting
│   ├── numberFormatters.ts      # Currency & percentage formatting
│   ├── colors.ts                # Risk level color mappings
│   ├── validators.ts            # Form validation
│   └── ...
├── styles/                       # Global CSS
│   ├── globals.css              # Global styles + Tailwind
│   ├── theme.css                # Theme variables (dark mode)
│   └── animations.css           # Custom animations
└── config/                       # Configuration
    └── env.ts                   # Environment config
```

## Pages & Routes

### Public Routes (No Authentication Required)
- `/` - Landing page
- `/login` - Login page
- `/register` - Registration page

### Protected Routes (Authentication Required)
- `/dashboard` - Main dashboard with KPIs
- `/dashboard/renewals` - Renewal management
- `/dashboard/members` - Household member management
- `/dashboard/documents` - Document upload & extraction
- `/dashboard/tasks` - Task list & tracking
- `/dashboard/insights` - AI insights & analytics
- `/dashboard/cash-simulator` - What-if scenario modeling
- `/dashboard/settings` - Preferences & settings

## State Management

### Zustand Store (src/store/authStore.ts)

```typescript
// Use auth state in any component
import useAuthStore from '@/store/authStore';

const MyComponent = () => {
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  return <div>Hello {user?.firstName}</div>;
};
```

### Features:
- Persisted in localStorage
- Access token & refresh token stored
- Automatic redirect on logout
- Token refresh on 401 response

## API Integration

### Using the API Service

```typescript
import { renewalsAPI, riskAPI, authAPI } from '@/services/api';

// Login
const { data } = await authAPI.login(email, password);

// Get renewals
const renewals = await renewalsAPI.list(orgId);

// Get risk insights
const riskScores = await riskAPI.getRiskScores(orgId);

// Run cash simulator
const forecast = await riskAPI.runCashSimulator(orgId, params);
```

### Error Handling

Automatic token refresh on 401:
```typescript
// If access token expires, automatically refreshes and retries request
// If refresh fails, clears auth and redirects to login
```

## Components

### Dashboard Components

**KPI Cards** - Display key metrics:
- Resilience Score (0-100)
- Cash Pressure Level
- Next Renewal countdown
- Task Completion Rate

**Risk Heatmap** - 2D matrix visualization:
- X-axis: Renewal cost (Low/High)
- Y-axis: Due date proximity (Soon/Later)
- Color: Risk level (green/yellow/red)
- Interactive: Click to filter renewals

**Cash Trend Chart** - Recharts line chart:
- X-axis: Months (next 12)
- Y-axis: Projected balance
- Hover for monthly breakdown

**Compliance Dashboard** - Bar chart:
- X-axis: Family members
- Y-axis: Task completion rate
- Color coded by performance

## Theming

### Dark Mode Support

```typescript
// Switch theme
import useUIStore from '@/store/uiStore';

const { isDarkMode, toggleTheme } = useUIStore();

<button onClick={toggleTheme}>
  {isDarkMode ? '☀️' : '🌙'}
</button>
```

### Color Palette (Risk Levels)

```css
--risk-low: #10b981 (Green)
--risk-medium: #f59e0b (Amber)
--risk-high: #ef4444 (Red)
--risk-critical: #7c2d12 (Dark Red)
```

## Forms & Validation

### React Hook Form + Zod

```typescript
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormData = z.infer<typeof schema>;

const MyForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}
    </form>
  );
};
```

## Building & Deployment

### Development
```bash
npm run dev
# Server on http://localhost:3000
```

### Type Checking
```bash
npm run type-check
```

### Production Build
```bash
npm run build
npm start
```

### Docker Build
```bash
docker build -t myhome-frontend:latest .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://your-api:3001 myhome-frontend:latest
```

## Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=MyHome

# Feature Flags
NEXT_PUBLIC_ENABLE_DARK_MODE=true
NEXT_PUBLIC_ENABLE_PWA=true

# Analytics (Optional)
# NEXT_PUBLIC_SENTRY_DSN=...
# NEXT_PUBLIC_GA_ID=...
```

## Testing

### Unit/Component Tests
```bash
npm run test
```

### E2E Tests (Playwright)
```bash
npm run test:e2e
```

### Linting
```bash
npm run lint
```

## Performance Optimization

### Image Optimization
- Next.js Image component with lazy loading
- Automatic WebP format when supported
- Responsive sizes

### Code Splitting
- Automatic Route-based code splitting
- Dynamic imports for heavy components

### Caching
- React Query for server state caching
- localStorage for auth tokens
- SWR for data fetching

## PWA Support

### Features Enabled:
- Service worker for offline support
- Install on home screen
- Responsive on mobile (375px minimum)

### Testing PWA:
1. Open DevTools → Application
2. Check "Service Workers" registered
3. Test offline mode

## Troubleshooting

### Issue: "Cannot find module @/..."
**Solution**: Path alias not working. Check `tsconfig.json` has correct `paths` config.

### Issue: "401 Unauthorized after token refresh"
**Solution**: Refresh token may be expired. Clear auth state and login again.

### Issue: CORS error from backend
**Solution**: Check `ALLOWED_ORIGINS` in backend `.env` includes your frontend URL.

## Next Steps

1. **Implement Dashboard Components** - Risk heatmap, cash chart, compliance dashboard
2. **Add Renewal Management** - Create/edit/delete renewals
3. **Document Upload** - Drag-drop uploader + OCR preview
4. **Task Management** - Create, assign, complete tasks
5. **AI Insights** - Display risk scores, predictions, resilience data
6. **Cash Simulator** - Interactive what-if scenario tool
7. **User Settings** - Profile, preferences, organization settings
8. **Mobile Optimization** - Test on low-end devices, improve touch interactions

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

**Version**: 1.0.0
**Last Updated**: February 23, 2024
**Author**: MyHome Team
**License**: MIT

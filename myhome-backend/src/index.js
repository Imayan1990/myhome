import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize from './config/database.js';
import logger from './config/logger.js';
import { errorHandler, notFoundHandler, asyncHandler } from './middleware/errorHandler.js';
import { verifyToken, generateAccessToken, generateRefreshToken, verifyRefreshToken } from './middleware/auth.js';
import { rowLevelSecurityMiddleware, addAuditContext, verifyOrgOwnership } from './middleware/rowLevelSecurity.js';
import { User, Organization } from './models/index.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ============ MIDDLEWARE ============

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
  credentials: true,
}));

// Body parser
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// ============ ROUTES ============

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Auth: Register
 * POST /api/auth/register
 * Body: { email, password, firstName, lastName, organizationName }
 */
app.post('/api/auth/register', asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, organizationName } = req.body;

  // Validate input
  if (!email || !password || !organizationName) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'email, password, and organizationName are required',
    });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    return res.status(409).json({
      error: 'DUPLICATE_ENTRY',
      message: 'Email already registered',
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create organization
  const organization = await Organization.create({
    name: organizationName,
    planType: 'free',
  });

  // Create user
  const user = await User.create({
    id: uuidv4(),
    organizationId: organization.id,
    email,
    password: hashedPassword,
    firstName,
    lastName,
    role: 'admin',
    isActive: true,
  });

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  logger.info(`User registered: ${user.id} in org ${organization.id}`);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: organization.id,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    },
  });
}));

/**
 * Auth: Login
 * POST /api/auth/login
 * Body: { email, password }
 */
app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'email and password are required',
    });
  }

  // Find user
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return res.status(401).json({
      error: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({
      error: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  }

  // Update last login
  await user.update({ lastLogin: new Date() });

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  logger.info(`User logged in: ${user.id}`);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: user.organizationId,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    },
  });
}));

/**
 * Auth: Refresh Token
 * POST /api/auth/refresh-token
 * Body: { refreshToken }
 */
app.post('/api/auth/refresh-token', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'refreshToken is required',
    });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'User not found or inactive',
      });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    res.json({
      success: true,
      data: {
        tokens: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        },
      },
    });
  } catch (error) {
    res.status(401).json({
      error: 'INVALID_REFRESH_TOKEN',
      message: 'Refresh token is invalid or expired',
    });
  }
}));

/**
 * Get current user profile (requires authentication)
 * GET /api/auth/me
 */
app.get('/api/auth/me', verifyToken, asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });

  res.json({
    success: true,
    data: { user },
  });
}));

/**
 * Protected test endpoint
 */
app.get('/api/test-protected', verifyToken, rowLevelSecurityMiddleware, (req, res) => {
  res.json({
    success: true,
    message: 'Protected endpoint accessed',
    user: req.user,
    organizationId: req.organizationId,
  });
});

// ============ ERROR HANDLING ============

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ============ DATABASE & SERVER ============

/**
 * Initialize database and start server
 */
async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connected');

    // Sync models (development only - use migrations in production)
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
      logger.info('Database models synced');
    }

    // Start server
    app.listen(PORT, () => {
      logger.info(`🚀 MyHome Backend running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await sequelize.close();
  process.exit(0);
});

startServer();

export default app;

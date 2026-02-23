import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';

/**
 * Verify JWT Token Middleware
 * Extracts and verifies JWT from Authorization header
 */
export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'No authorization header provided',
      });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request
    req.user = decoded;
    logger.debug(`Token verified for user ${decoded.id}`);
    next();
  } catch (error) {
    logger.warn('Token verification failed:', error.message);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'TOKEN_EXPIRED',
        message: 'Token has expired. Please refresh your token.',
      });
    }

    return res.status(401).json({
      error: 'INVALID_TOKEN',
      message: 'Invalid or malformed token',
    });
  }
};

/**
 * Generate JWT Access Token
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRATION || '15m' }
  );
};

/**
 * Generate JWT Refresh Token
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      organizationId: user.organizationId,
      type: 'refresh',
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d' }
  );
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid refresh token type');
    }
    return decoded;
  } catch (error) {
    logger.warn('Refresh token verification failed:', error.message);
    throw error;
  }
};

/**
 * Role-based access control middleware
 * @param {string[]} allowedRoles - Array of roles allowed to access
 */
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(`Access denied: User ${req.user.id} with role ${req.user.role} tried to access admin endpoint`);
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `This endpoint requires one of these roles: ${allowedRoles.join(', ')}`,
      });
    }

    next();
  };
};

export default {
  verifyToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  requireRole,
};

import logger from '../config/logger.js';

/**
 * Global error handler middleware
 * Catches all errors and returns standardized responses
 */
export const errorHandler = (err, req, res, next) => {
  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    userId: req.user?.id,
    organizationId: req.organizationId,
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: err.message,
      details: err.details || {},
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors?.[0]?.path || 'unknown';
    return res.status(409).json({
      error: 'DUPLICATE_ENTRY',
      message: `${field} already exists`,
      field,
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Invalid data provided',
      details: err.errors.map((e) => ({ field: e.path, message: e.message })),
    });
  }

  if (err.message === 'UNAUTHORIZED') {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Authentication required',
    });
  }

  if (err.message === 'FORBIDDEN' || err.message.includes('FORBIDDEN')) {
    return res.status(403).json({
      error: 'FORBIDDEN',
      message: err.message.replace('FORBIDDEN: ', ''),
    });
  }

  if (err.message === 'NOT_FOUND' || err.message.includes('NOT_FOUND')) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: err.message.replace('NOT_FOUND: ', ''),
    });
  }

  // Default 500 error
  const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  res.status(err.status || 500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message,
    requestId,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * 404 handler - catches undefined routes
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

/**
 * Async handler wrapper to catch Promise rejections
 * Usage: router.get('/path', asyncHandler(async (req, res) => { ... }))
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default {
  errorHandler,
  notFoundHandler,
  asyncHandler,
};

// Valid role enums
export const ROLES = {
  ADMIN: 'admin',
  FINANCE_LEAD: 'finance_lead',
  OPERATIONS_LEAD: 'operations_lead',
  MEMBER: 'member',
};

// Plan types
export const PLAN_TYPES = {
  FREE: 'free',
  STARTER: 'starter',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
};

// Renewal categories
export const RENEWAL_CATEGORIES = {
  INSURANCE: 'insurance',
  SUBSCRIPTION: 'subscription',
  MAINTENANCE: 'maintenance',
  LICENSE: 'license',
  REGISTRATION: 'registration',
};

// Task types
export const TASK_TYPES = {
  RENEW: 'renew',
  REVIEW: 'review',
  DOCUMENT: 'document',
  VERIFY: 'verify',
  PAY: 'pay',
};

// Task status
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
};

// Renewal status
export const RENEWAL_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
  AUTO_RENEWED: 'auto_renewed',
};

// Risk levels
export const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

// Risk thresholds (0-100 scale)
export const RISK_THRESHOLDS = {
  LOW: 25,
  MEDIUM: 50,
  HIGH: 75,
  CRITICAL: 100,
};

// Notification types
export const NOTIFICATION_TYPES = {
  RENEWAL_DUE: 'renewal_due',
  TASK_REMINDER: 'task_reminder',
  CASH_ALERT: 'cash_alert',
  COMPLIANCE_RISK: 'compliance_risk',
  DOCUMENT_UPLOADED: 'document_uploaded',
  GENERAL: 'general',
};

// Notification channels
export const NOTIFICATION_CHANNELS = {
  EMAIL: 'email',
  PUSH: 'push',
  IN_APP: 'in_app',
};

// Cash pressure levels
export const CASH_PRESSURE_LEVELS = {
  LOW: 'low',
  MODERATE: 'moderate',
  HIGH: 'high',
  CRITICAL: 'critical',
};

// API Response codes
export const API_CODES = {
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
};

// JWT defaults
export const JWT_DEFAULTS = {
  ACCESS_EXPIRATION: process.env.JWT_EXPIRATION || '15m',
  REFRESH_EXPIRATION: process.env.JWT_REFRESH_EXPIRATION || '7d',
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

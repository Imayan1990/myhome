import logger from '../config/logger.js';
import { AuditLog } from '../models/index.js';

/**
 * Row-Level Security Middleware
 * Enforces organization-based data isolation
 * Extracts organizationId from JWT and injects into all queries
 */
export const rowLevelSecurityMiddleware = (req, res, next) => {
  try {
    // Extract user from auth middleware (assumes it's already provided)
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'User not authenticated',
      });
    }

    // Inject organizationId and userId into request for query filtering
    req.organizationId = user.organizationId;
    req.userId = user.id;
    req.userRole = user.role;

    logger.debug(`RLS: User ${user.id} accessing org ${user.organizationId}`);
    next();
  } catch (error) {
    logger.error('RLS middleware error:', error);
    res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
  }
};

/**
 * Verify organization ownership
 * Ensures user belongs to the requested organization
 */
export const verifyOrgOwnership = (req, res, next) => {
  const { orgId } = req.params;
  const userOrgId = req.organizationId;

  if (orgId !== userOrgId) {
    logger.warn(`Unauthorized org access attempt: User ${req.userId} tried to access org ${orgId}, but belongs to ${userOrgId}`);
    return res.status(403).json({
      error: 'FORBIDDEN',
      message: 'You do not have access to this organization',
    });
  }

  next();
};

/**
 * Audit logging decorator
 * Logs all data modifications (create, update, delete)
 */
export const auditLog = async (userId, organizationId, entityType, entityId, action, changes = {}) => {
  try {
    await AuditLog.create({
      userId,
      organizationId,
      entityType,
      entityId,
      action,
      changes,
      ipAddress: null, // Will be set in route middleware with req.ip
      userAgent: null, // Will be set in route middleware with req.get('user-agent')
    });
  } catch (error) {
    logger.error(`Audit log failed for ${entityType} ${entityId}:`, error);
    // Don't throw - audit failure shouldn't block the operation
  }
};

/**
 * Add audit context to request
 */
export const addAuditContext = (req, res, next) => {
  req.auditLog = auditLog;
  req.auditContext = {
    userId: req.userId,
    organizationId: req.organizationId,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  };
  next();
};

/**
 * Verify resource ownership
 * Ensures resource belongs to user's organization
 * Usage: await verifyResourceOwnership(orgId, resourceOrgId, 'Renewal')
 */
export const verifyResourceOwnership = (resourceOrgId, userOrgId, resourceType) => {
  if (resourceOrgId !== userOrgId) {
    logger.warn(`Unauthorized resource access: Resource ${resourceType} org ${resourceOrgId} accessed by user in org ${userOrgId}`);
    throw new Error(`FORBIDDEN: ${resourceType} does not belong to your organization`);
  }
};

export default {
  rowLevelSecurityMiddleware,
  verifyOrgOwnership,
  verifyResourceOwnership,
  auditLog,
  addAuditContext,
};

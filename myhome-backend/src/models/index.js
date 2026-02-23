import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { ROLES, RENEWAL_CATEGORIES, RENEWAL_STATUS, TASK_STATUS, TASK_TYPES, RISK_LEVELS, NOTIFICATION_TYPES, NOTIFICATION_CHANNELS } from '../config/constants.js';

// 1. Organization Model (Multi-tenant foundation)
export const Organization = sequelize.define('Organization', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  planType: {
    type: DataTypes.ENUM('free', 'starter', 'pro', 'enterprise'),
    defaultValue: 'free',
  },
  sector: {
    type: DataTypes.STRING,
    defaultValue: 'household',
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'organizations', timestamps: true });

// 2. User Model
export const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM(Object.values(ROLES)),
    defaultValue: 'member',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  profilePicture: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  notificationPreferences: {
    type: DataTypes.JSONB,
    defaultValue: { emailOnRenewal: true, emailOnTask: true, emailOnCash: true },
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'users', timestamps: true, indexes: [{ fields: ['organizationId', 'email'] }] });

// 3. Member Model (Family members)
export const Member = sequelize.define('Member', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  relationship: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM(Object.values(ROLES)),
    defaultValue: 'member',
  },
  assignedTasks: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  taskCompletionRate: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 100.00,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'members', timestamps: true, indexes: [{ fields: ['organizationId', 'isActive'] }] });

// 4. Renewal Model
export const Renewal = sequelize.define('Renewal', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM(Object.values(RENEWAL_CATEGORIES)),
    defaultValue: 'insurance',
  },
  provider: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  policyNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  coverageType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  premiumAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  billingFrequency: {
    type: DataTypes.ENUM('monthly', 'quarterly', 'annual'),
    defaultValue: 'annual',
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  renewalDaysBefore: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
  },
  assignedToMemberId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'members', key: 'id' },
  },
  completionStatus: {
    type: DataTypes.ENUM(Object.values(RENEWAL_STATUS)),
    defaultValue: 'pending',
  },
  lastRenewalDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  nextRenewalDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  renewalCost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  isAutoRenewal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  riskScore: {
    type: DataTypes.INTEGER,
    defaultValue: 50,
  },
  riskLevel: {
    type: DataTypes.ENUM(Object.values(RISK_LEVELS)),
    defaultValue: 'medium',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'renewals', timestamps: true, indexes: [{ fields: ['organizationId', 'dueDate', 'completionStatus'] }] });

// 5. Document Model
export const Document = sequelize.define('Document', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  fileKey: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  originalFileName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fileType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  uploadedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  extractedData: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  extractionStatus: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
    defaultValue: 'pending',
  },
  extractionError: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  associatedRenewalId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'renewals', key: 'id' },
  },
  uploadedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'documents', timestamps: true, indexes: [{ fields: ['organizationId', 'uploadedAt'] }] });

// 6. RiskScore Model (AI Module 1 Output)
export const RiskScore = sequelize.define('RiskScore', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  renewalId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'renewals', key: 'id' },
  },
  riskScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  riskLevel: {
    type: DataTypes.ENUM(Object.values(RISK_LEVELS)),
    allowNull: false,
  },
  riskFactors: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  reasoning: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  calculatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'riskscores', timestamps: true, indexes: [{ fields: ['organizationId', 'calculatedAt'] }] });

// 7. CashPressure Model (AI Module 2 Output)
export const CashPressure = sequelize.define('CashPressure', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  forecastPeriodStart: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  forecastPeriodEnd: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  monthlyCash: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  aggregateMetrics: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  cashPressureLevel: {
    type: DataTypes.ENUM('low', 'moderate', 'high', 'critical'),
    defaultValue: 'moderate',
  },
  recommendations: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: [],
  },
  calculatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'cashpressure', timestamps: true, indexes: [{ fields: ['organizationId', 'forecastPeriodStart'] }] });

// 8. BehaviorPrediction Model (AI Module 3)
export const BehaviorPrediction = sequelize.define('BehaviorPrediction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  memberId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'members', key: 'id' },
  },
  missProbability: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
  },
  predictionConfidence: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
  },
  factors: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  recommendedActions: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: [],
  },
  predictedMissDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  calculatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'behaviorpredictions', timestamps: true, indexes: [{ fields: ['organizationId', 'memberId', 'calculatedAt'] }] });

// 9. ResilienceScore Model
export const ResilienceScore = sequelize.define('ResilienceScore', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
    unique: true,
  },
  overallScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  scoreBreakdown: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  vulnerabilities: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  strengths: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  recommendations: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  trendDirection: {
    type: DataTypes.ENUM('improving', 'stable', 'declining'),
    defaultValue: 'stable',
  },
  calculatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'resiliencescores', timestamps: true });

// 10. Task Model
export const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  assignedToMemberId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'members', key: 'id' },
  },
  renewalId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'renewals', key: 'id' },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  taskType: {
    type: DataTypes.ENUM(Object.values(TASK_TYPES)),
    defaultValue: 'renew',
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium',
  },
  status: {
    type: DataTypes.ENUM(Object.values(TASK_STATUS)),
    defaultValue: 'pending',
  },
  completionDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  completedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  remindersSent: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastReminderAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'tasks', timestamps: true, indexes: [{ fields: ['organizationId', 'assignedToMemberId', 'status', 'dueDate'] }] });

// 11. Notification Model
export const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  recipientId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  type: {
    type: DataTypes.ENUM(Object.values(NOTIFICATION_TYPES)),
    allowNull: false,
  },
  channel: {
    type: DataTypes.ENUM(Object.values(NOTIFICATION_CHANNELS)),
    allowNull: false,
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  body: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'read', 'failed'),
    defaultValue: 'pending',
  },
  sentAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  readAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  retryCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastRetryAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  failureReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'notifications', timestamps: true, indexes: [{ fields: ['organizationId', 'recipientId', 'status', 'createdAt'] }] });

// 12. AuditLog Model
export const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'organizations', key: 'id' },
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  entityType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  entityId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  action: {
    type: DataTypes.ENUM('create', 'update', 'delete', 'export', 'view'),
    allowNull: false,
  },
  changes: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, { tableName: 'auditlog', timestamps: false, indexes: [{ fields: ['organizationId', 'createdAt'] }] });

// ============ MODEL ASSOCIATIONS ============

// Organization
Organization.hasMany(User, { foreignKey: 'organizationId', as: 'users' });
Organization.hasMany(Member, { foreignKey: 'organizationId', as: 'members' });
Organization.hasMany(Renewal, { foreignKey: 'organizationId', as: 'renewals' });
Organization.hasMany(Document, { foreignKey: 'organizationId', as: 'documents' });
Organization.hasMany(Task, { foreignKey: 'organizationId', as: 'tasks' });
Organization.hasMany(RiskScore, { foreignKey: 'organizationId', as: 'riskScores' });
Organization.hasMany(CashPressure, { foreignKey: 'organizationId', as: 'cashPressures' });
Organization.hasMany(BehaviorPrediction, { foreignKey: 'organizationId', as: 'behaviorPredictions' });
Organization.hasOne(ResilienceScore, { foreignKey: 'organizationId', as: 'resilienceScore' });
Organization.hasMany(Notification, { foreignKey: 'organizationId', as: 'notifications' });
Organization.hasMany(AuditLog, { foreignKey: 'organizationId', as: 'auditLogs' });

// User
User.belongsTo(Organization, { foreignKey: 'organizationId' });
User.hasMany(Notification, { foreignKey: 'recipientId', as: 'notifications' });

// Member
Member.belongsTo(Organization, { foreignKey: 'organizationId' });
Member.belongsTo(User, { foreignKey: 'userId', allowNull: true });
Member.hasMany(Renewal, { foreignKey: 'assignedToMemberId', as: 'assignedRenewals' });
Member.hasMany(Task, { foreignKey: 'assignedToMemberId', as: 'assignedTasks' });
Member.hasMany(BehaviorPrediction, { foreignKey: 'memberId', as: 'predictions' });

// Renewal
Renewal.belongsTo(Organization, { foreignKey: 'organizationId' });
Renewal.belongsTo(Member, { foreignKey: 'assignedToMemberId', allowNull: true, as: 'assignedMember' });
Renewal.hasMany(Document, { foreignKey: 'associatedRenewalId', as: 'documents' });
Renewal.hasMany(RiskScore, { foreignKey: 'renewalId', as: 'riskScores' });
Renewal.hasMany(Task, { foreignKey: 'renewalId', as: 'tasks' });

// Document
Document.belongsTo(Organization, { foreignKey: 'organizationId' });
Document.belongsTo(User, { foreignKey: 'uploadedBy', allowNull: true, as: 'uploadedByUser' });
Document.belongsTo(Renewal, { foreignKey: 'associatedRenewalId', allowNull: true, as: 'renewal' });

// RiskScore
RiskScore.belongsTo(Organization, { foreignKey: 'organizationId' });
RiskScore.belongsTo(Renewal, { foreignKey: 'renewalId' });

// CashPressure
CashPressure.belongsTo(Organization, { foreignKey: 'organizationId' });

// BehaviorPrediction
BehaviorPrediction.belongsTo(Organization, { foreignKey: 'organizationId' });
BehaviorPrediction.belongsTo(Member, { foreignKey: 'memberId' });

// ResilienceScore
ResilienceScore.belongsTo(Organization, { foreignKey: 'organizationId' });

// Task
Task.belongsTo(Organization, { foreignKey: 'organizationId' });
Task.belongsTo(Member, { foreignKey: 'assignedToMemberId', allowNull: true, as: 'assignedMember' });
Task.belongsTo(Renewal, { foreignKey: 'renewalId', allowNull: true, as: 'renewal' });
Task.belongsTo(User, { foreignKey: 'completedBy', allowNull: true, as: 'completedByUser' });

// Notification
Notification.belongsTo(Organization, { foreignKey: 'organizationId' });
Notification.belongsTo(User, { foreignKey: 'recipientId' });

// AuditLog
AuditLog.belongsTo(Organization, { foreignKey: 'organizationId' });
AuditLog.belongsTo(User, { foreignKey: 'userId', allowNull: true, as: 'user' });

export default {
  Organization,
  User,
  Member,
  Renewal,
  Document,
  RiskScore,
  CashPressure,
  BehaviorPrediction,
  ResilienceScore,
  Task,
  Notification,
  AuditLog,
};

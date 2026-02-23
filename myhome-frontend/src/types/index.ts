// User types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'finance_lead' | 'operations_lead' | 'member';
  organizationId: string;
  lastLogin?: Date;
}

// Organization types
export interface Organization {
  id: string;
  name: string;
  planType: 'free' | 'starter' | 'pro' | 'enterprise';
  sector?: string;
}

// Renewal types
export interface Renewal {
  id: string;
  organizationId: string;
  name: string;
  category: 'insurance' | 'subscription' | 'maintenance' | 'license' | 'registration';
  provider?: string;
  policyNumber?: string;
  premiumAmount?: number;
  dueDate: string;
  renewalDaysBefore: number;
  assignedToMemberId?: string;
  completionStatus: 'pending' | 'completed' | 'overdue' | 'auto_renewed';
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

// Risk Score types
export interface RiskScore {
  id: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  factors: Record<string, any>;
  calculatedAt: string;
}

// Cash Pressure types
export interface CashPressure {
  id: string;
  cashPressureLevel: 'low' | 'moderate' | 'high' | 'critical';
  aggregateMetrics: {
    emergency_fund_runway?: number;
    liability_percentage?: number;
    savings_rate?: number;
  };
}

// Resilience Score types
export interface ResilienceScore {
  id: string;
  overallScore: number;
  breakdown: {
    renewal_readiness: number;
    cash_stability: number;
    compliance_likelihood: number;
    document_completeness: number;
  };
  vulnerabilities: string[];
  strengths: string[];
  recommendations: string[];
}

// Task types
export interface Task {
  id: string;
  title: string;
  description?: string;
  taskType: 'renew' | 'review' | 'document' | 'verify' | 'pay';
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue' | 'cancelled';
  assignedToMemberId?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Auth tokens
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import { riskAPI } from '@/services/api';
import { ResilienceScore, CashPressure, RiskScore } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();

  const [resilienceScore, setResilienceScore] = useState<ResilienceScore | null>(null);
  const [cashPressure, setCashPressure] = useState<CashPressure | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const fetchDashboardData = async () => {
      try {
        if (!user) return;

        // Fetch resilience score
        const resilienceRes = await riskAPI.getResilienceScore(user.organizationId);
        setResilienceScore(resilienceRes.data?.data?.resilienceScore || null);

        // Fetch cash pressure
        const cashRes = await riskAPI.getCashPressure(user.organizationId);
        setCashPressure(cashRes.data?.data?.cashPressure || null);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow">
        <div className="container-app py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">🏠 MyHome Dashboard</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Welcome, {user?.firstName} {user?.lastName}</p>
          </div>
          <button
            onClick={logout}
            className="btn-secondary"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-app py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400 animate-pulse">Loading dashboard data...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            {/* KPI Card: Resilience Score */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Resilience Score</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {resilienceScore?.overallScore || 'N/A'}
                  </p>
                </div>
                <div className="text-3xl">📊</div>
              </div>
              {resilienceScore && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                  Trending: {resilienceScore.trendDirection}
                </p>
              )}
            </div>

            {/* KPI Card: Cash Pressure */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Cash Pressure</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                    {cashPressure?.cashPressureLevel || 'N/A'}
                  </p>
                </div>
                <div className="text-3xl">💰</div>
              </div>
            </div>

            {/* KPI Card: Organization */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Organization</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 truncate">
                    {user?.organizationId?.slice(0, 8)}...
                  </p>
                </div>
                <div className="text-3xl">🏢</div>
              </div>
            </div>

            {/* KPI Card: Role */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Your Role</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 capitalize">
                    {user?.role.replace('_', ' ')}
                  </p>
                </div>
                <div className="text-3xl">👤</div>
              </div>
            </div>
          </div>
        )}

        {/* Coming Soon Sections */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">📋 Upcoming Renewals</h2>
            <p className="text-slate-600 dark:text-slate-400">Coming soon...</p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">📊 Cash Forecast</h2>
            <p className="text-slate-600 dark:text-slate-400">Coming soon...</p>
          </div>
        </div>
      </main>
    </div>
  );
}

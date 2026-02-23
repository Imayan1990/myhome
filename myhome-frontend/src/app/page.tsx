'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 py-4 bg-white dark:bg-slate-900 shadow-sm">
        <div className="text-2xl font-bold text-blue-600">🏠 MyHome</div>
        <div className="space-x-4">
          <Link href="/login" className="btn-secondary">
            Login
          </Link>
          <Link href="/register" className="btn-primary">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold mb-4 text-slate-900 dark:text-white">
          AI Family CFO
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
          Household Risk Intelligence & Financial Management Platform
        </p>
        <p className="text-lg text-slate-500 dark:text-slate-300 mb-12 max-w-3xl mx-auto">
          Never miss an insurance renewal, track household cash flow, predict task completion rates, and get AI-powered insights for your family's financial resilience.
        </p>

        <Link href="/register" className="btn-primary inline-block mb-12">
          Start Your Free Trial
        </Link>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mt-16">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-bold mb-2">Renewal Tracker</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Track all insurance & subscription renewals with AI risk scoring
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
            <div className="text-3xl mb-2">💰</div>
            <h3 className="font-bold mb-2">Cash Forecast</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              12-month cash projection with emergency fund analysis
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
            <div className="text-3xl mb-2">🎯</div>
            <h3 className="font-bold mb-2">Task Predictions</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              AI predicts who'll miss tasks and sends proactive reminders
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
            <div className="text-3xl mb-2">📄</div>
            <h3 className="font-bold mb-2">Document OCR</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              OCR + AI extracts data from PDFs & auto-creates renewals
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 py-8 bg-white dark:bg-slate-900 text-center text-sm text-slate-600 dark:text-slate-400">
        <p>MyHome © 2024 - AI Family CFO Platform</p>
      </footer>
    </div>
  );
}

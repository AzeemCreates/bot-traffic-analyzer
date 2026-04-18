"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import StatsCards from "@/components/StatsCards";
import SessionTable from "@/components/SessionTable";
import AlertFeed from "@/components/AlertFeed";
import ClickChart from "@/components/ClickChart";
import ProductBreakdown from "@/components/ProductBreakdown";
import { DashboardStats, Session, Alert, ProductStats } from "@/lib/types";

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [products, setProducts] = useState<ProductStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, sessionsRes, alertsRes, productsRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/sessions"),
        fetch("/api/alerts"),
        fetch("/api/products"),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (sessionsRes.ok) setSessions(await sessionsRes.json());
      if (alertsRes.ok) setAlerts(await alertsRes.json());
      if (productsRes.ok) setProducts(await productsRes.json());
    } catch {
      //silent — dashboard retries every 5s
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  async function generateDemo() {
    setDemoLoading(true);
    try {
      await fetch("/api/demo", { method: "POST" });
      await fetchData();
    } catch {
      //silent
    }
    setDemoLoading(false);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Smart Click Analyzer
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              AI-Powered Bot Detection Dashboard
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`w-2 h-2 rounded-full ${
                loading ? "bg-amber-500 animate-pulse" : "bg-green-500"
              }`}
            />
            <span className="text-xs text-gray-500">
              {loading ? "Syncing..." : "Live"}
            </span>
            <button
              onClick={generateDemo}
              disabled={demoLoading}
              className="ml-4 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg transition-colors"
            >
              {demoLoading ? "Generating..." : "Generate Demo Data"}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <StatsCards stats={stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-lg p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-4">
              Session Distribution
            </h2>
            <ClickChart sessions={sessions} />
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-4">
              Recent Alerts
            </h2>
            <AlertFeed alerts={alerts} />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <h2 className="text-sm font-medium text-gray-400 mb-4">
            Clicks Per Product — Human vs Bot
          </h2>
          <ProductBreakdown products={products} />
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-400 mb-3">
            Sessions
          </h2>
          <SessionTable sessions={sessions} />
        </div>
      </div>

      <Link
        href="/assistant"
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-600/20 transition-colors"
        title="AI Assistant"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6 text-white"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </Link>
    </main>
  );
}

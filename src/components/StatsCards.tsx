"use client";

import { DashboardStats } from "@/lib/types";

export default function StatsCards({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return null;

  const cards = [
    { label: "Total Clicks", value: stats.total_clicks, color: "text-blue-400" },
    { label: "Total Sessions", value: stats.total_sessions, color: "text-cyan-400" },
    { label: "Human Sessions", value: stats.human_sessions, color: "text-green-400" },
    { label: "Bot Sessions", value: stats.suspicious_sessions, color: "text-red-400" },
    { label: "Avg Confidence", value: `${(stats.avg_confidence * 100).toFixed(0)}%`, color: "text-amber-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-gray-900 border border-gray-800 rounded-lg p-4"
        >
          <p className="text-xs text-gray-500 uppercase tracking-wider">
            {card.label}
          </p>
          <p className={`text-2xl font-bold mt-1 ${card.color}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}

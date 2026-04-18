"use client";

import { Alert } from "@/lib/types";

export default function AlertFeed({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) {
    return (
      <div className="text-gray-600 text-sm text-center py-4">
        No alerts triggered yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {alerts.map((a, i) => (
        <div
          key={a.id ?? i}
          className="flex items-start gap-3 p-3 bg-red-500/5 border border-red-500/10 rounded-lg"
        >
          <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm text-gray-300 truncate">
              <span className="font-mono text-xs text-red-400">
                {a.session_id}
              </span>
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{a.reason}</p>
            <p className="text-xs text-gray-600 mt-0.5">
              {a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : ""}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

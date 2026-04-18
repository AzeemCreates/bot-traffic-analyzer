"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Session } from "@/lib/types";

export default function ClickChart({ sessions }: { sessions: Session[] }) {
  const human = sessions
    .filter((s) => !s.is_suspicious && s.click_count > 0)
    .map((s) => ({
      clicks: s.click_count,
      confidence: Math.round(s.confidence_score * 100),
      id: s.session_id,
    }));

  const bot = sessions
    .filter((s) => s.is_suspicious)
    .map((s) => ({
      clicks: s.click_count,
      confidence: Math.round(s.confidence_score * 100),
      id: s.session_id,
    }));

  if (human.length === 0 && bot.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-600 text-sm">
        No data to chart yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis
          dataKey="clicks"
          name="Clicks"
          type="number"
          stroke="#4b5563"
          fontSize={12}
          label={{ value: "Click Count", position: "bottom", fill: "#6b7280", fontSize: 11 }}
        />
        <YAxis
          dataKey="confidence"
          name="Bot Score"
          unit="%"
          stroke="#4b5563"
          fontSize={12}
          label={{ value: "Bot Score %", angle: -90, position: "insideLeft", fill: "#6b7280", fontSize: 11 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#111827",
            border: "1px solid #1f2937",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          cursor={{ strokeDasharray: "3 3" }}
        />
        <Legend wrapperStyle={{ fontSize: "12px" }} />
        <Scatter name="Human" data={human} fill="#22c55e" opacity={0.7} />
        <Scatter name="Bot" data={bot} fill="#ef4444" opacity={0.7} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ProductStats } from "@/lib/types";

export default function ProductBreakdown({ products }: { products: ProductStats[] }) {
  if (products.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-600 text-sm">
        No product data yet.
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={products}
          margin={{ top: 10, right: 10, bottom: 60, left: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="product"
            stroke="#4b5563"
            fontSize={11}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis stroke="#4b5563" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#111827",
              border: "1px solid #1f2937",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="human_clicks" name="Human" fill="#22c55e" stackId="a" />
          <Bar dataKey="bot_clicks" name="Bot" fill="#ef4444" stackId="a" />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 space-y-2">
        {products
          .filter((p) => p.bot_percentage > 40)
          .map((p) => (
            <div
              key={p.product}
              className="flex items-center gap-3 p-2 bg-red-500/5 border border-red-500/10 rounded-lg text-sm"
            >
              <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              <span className="text-gray-300">
                <span className="font-medium text-red-400">{p.bot_percentage}%</span> of{" "}
                <span className="font-medium text-white">{p.product}</span> clicks
                are bot traffic
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

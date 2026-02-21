"use client";

import Card from "@/components/ui/Card";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

export default function RevenueVsExpenses({
  data,
}: {
  data: { label: string; revenue: number; expenses: number }[];
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-extrabold">Revenue vs Expenses</div>
          <div className="text-sm text-slate-500">
            Performance comparison over the selected range
          </div>
        </div>
        <div className="text-sm text-slate-500">
          <span className="mr-5 inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2F7DFF]" /> Revenue
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Expenses
          </span>
        </div>
      </div>

      <div className="mt-4 h-[420px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 8, right: 20, top: 10, bottom: 0 }}>
            <XAxis
              dataKey="label"
              tick={{ fill: "#64748b", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#2F7DFF"
              strokeWidth={3}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#CBD5E1"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
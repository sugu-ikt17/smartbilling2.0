"use client";

import Card from "@/components/ui/Card";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function InflowOutflowBars({
  data,
}: {
  data: { month: string; income: number; expense: number }[];
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-extrabold">Inflows vs Outflows</div>
          <div className="text-sm text-slate-500">Comparison of net cash flow</div>
        </div>
        <div className="text-sm text-slate-500">
          <span className="mr-3 inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2F7DFF]" /> Income
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Expense
          </span>
        </div>
      </div>

      <div className="mt-4 h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Bar dataKey="income" fill="#2F7DFF" radius={[10, 10, 10, 10]} />
            <Bar dataKey="expense" fill="#E2E8F0" radius={[10, 10, 10, 10]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
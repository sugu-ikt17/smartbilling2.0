"use client";

import Card from "@/components/ui/Card";
import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts";

export default function CashflowDonut({
  revenue,
  expenses,
  pending,
  totalLabel,
}: {
  revenue: number;
  expenses: number;
  pending: number;
  totalLabel: string;
}) {
  const data = [
    { name: "Revenue", value: Math.max(0, revenue), color: "#93C5FD" },
    { name: "Expenses", value: Math.max(0, expenses), color: "#E2E8F0" },
    { name: "Pending", value: Math.max(0, pending), color: "#FDBA74" },
  ];

  const total = data.reduce((s, x) => s + x.value, 0);

  return (
    <Card className="p-6">
      <div className="text-lg font-extrabold">Cash-flow Distribution</div>
      <div className="mt-4 h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={70}
              outerRadius={92}
              paddingAngle={4}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>

            {/* Center text using a simple overlay */}
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="-mt-[150px] flex flex-col items-center justify-center text-center pointer-events-none">
        <div className="text-2xl font-extrabold">{totalLabel}</div>
        <div className="text-xs tracking-wide text-slate-500">TOTAL VOLUME</div>
        <div className="mt-2 text-xs text-slate-500">
          Revenue / Expenses / Pending
        </div>
        <div className="mt-3 text-xs text-slate-400">({total.toFixed(0)} units)</div>
      </div>
    </Card>
  );
}
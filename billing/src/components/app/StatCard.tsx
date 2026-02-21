import Card from "@/components/ui/Card";
import { ReactNode } from "react";

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "neutral",
}: {
  title: string;
  value: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  tone?: "neutral" | "green" | "orange" | "red";
}) {
  const toneMap = {
    neutral: "text-slate-600",
    green: "text-emerald-700",
    orange: "text-orange-700",
    red: "text-red-700",
  }[tone];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wide text-slate-500">{title.toUpperCase()}</div>
          <div className="mt-2 text-3xl font-extrabold">{value}</div>
          {subtitle ? <div className={`mt-2 text-sm font-semibold ${toneMap}`}>{subtitle}</div> : null}
        </div>
        {icon ? (
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-50 border border-slate-200/70">
            {icon}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
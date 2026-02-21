import clsx from "clsx";

export function StatusBadge({ status }: { status: "PAID" | "PENDING" | "OVERDUE" | "SUCCEEDED" | "FAILED" | "REFUNDED" }) {
  const map: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
    SUCCEEDED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PENDING: "bg-orange-50 text-orange-700 border-orange-200",
    OVERDUE: "bg-red-50 text-red-700 border-red-200",
    FAILED: "bg-red-50 text-red-700 border-red-200",
    REFUNDED: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span className={clsx("inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold", map[status])}>
      {status}
    </span>
  );
}
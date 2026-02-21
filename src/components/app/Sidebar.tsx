"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { LayoutGrid, FileText, CreditCard, Receipt, BarChart3, Settings } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/payments", label: "Payments History", icon: CreditCard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { data: session } = useSession();
  const businessName = (session?.user as any)?.businessName || "Doni Zone";

  return (
    <aside className="card h-fit overflow-hidden">
      <div className="p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-bold">
            {businessName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold truncate max-w-[150px]">
              {businessName}
            </div>
            <div className="text-xs text-slate-500">Business Plan</div>
          </div>
        </div>

        <nav className="mt-6 space-y-1">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-3 rounded-2xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100/70"
            >
              <n.icon className="h-4 w-4 text-slate-500" />
              {n.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-200/60 p-5">
        <div className="rounded-2xl bg-[#F6FAFF] p-4 border border-slate-200/60">
          <div className="text-xs font-semibold text-[#2F7DFF]">USAGE</div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
            <div className="h-2 w-[75%] rounded-full bg-[#2F7DFF]" />
          </div>
          <div className="mt-2 text-xs text-slate-500">750 / 1000 invoices sent</div>
        </div>

        <Link
          href="/invoices/new"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#2F7DFF] px-4 py-3 text-sm font-semibold text-white shadow-sm"
        >
          + Create Invoice
        </Link>
      </div>
    </aside>
  );
}
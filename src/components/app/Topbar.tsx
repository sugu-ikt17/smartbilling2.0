"use client";

import { useSession } from "next-auth/react";
import { Bell, Search } from "lucide-react";

export default function Topbar() {
  const { data: session } = useSession();

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-xl font-extrabold">Overview</div>
        <div className="text-sm text-slate-500">Monitor your revenue, invoices, and expenses.</div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 md:flex">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            className="w-[260px] text-sm outline-none placeholder:text-slate-400"
            placeholder="Search records..."
          />
        </div>

        <button className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white">
          <Bell className="h-4 w-4 text-slate-600" />
        </button>

        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2">
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold">
              {session?.user?.name || "SUGANTHARAJAN"}
            </div>
            <div className="text-xs text-slate-500">Owner</div>
          </div>
          <div className="h-9 w-9 rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
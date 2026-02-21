"use client";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useState } from "react";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());

    const res = await fetch("/api/v1/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Signup failed");
      setLoading(false);
      return;
    }

    window.location.href = "/login";
  }

  return (
    <div className="mx-auto grid max-w-md place-items-center">
      <div className="mb-8 text-center">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-extrabold">
          S
        </div>
        <div className="mt-4 text-2xl font-extrabold">Create your SmartBilling account</div>
        <div className="mt-1 text-sm text-slate-500">Start your free trial in minutes</div>
      </div>

      <Card className="w-full p-7">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Business Name</label>
            <input name="businessName" className="input mt-2 w-full" placeholder="Acme Studio" required />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Email</label>
            <input name="email" type="email" className="input mt-2 w-full" placeholder="you@company.com" required />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <input name="password" type="password" className="input mt-2 w-full" placeholder="Minimum 8 characters" required />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">GST/VAT Number</label>
            <input name="gstVatNumber" className="input mt-2 w-full" placeholder="Optional" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Region</label>
              <select name="region" className="input mt-2 w-full">
                <option value="IN">India (GST)</option>
                <option value="EU">Europe (VAT)</option>
                <option value="US">United States</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Currency</label>
              <select name="currency" className="input mt-2 w-full">
                <option value="INR">INR</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button className="w-full py-3" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-200/70 pt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#2F7DFF]">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
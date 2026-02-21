"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type Rule = { id: string; name: string; rate: string; region: string; active: boolean };

export default function TaxSettings({ businessId, region }: { businessId: string; region: string }) {
  const [rules, setRules] = useState<Rule[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [rate, setRate] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch(`/api/v1/tax-rules?businessId=${businessId}`);
    const j = await res.json();
    const r = (j.rules as Rule[]).filter((x) => x.region === region);
    setRules(r);
    const active = r.find((x) => x.active) ?? r[0];
    if (active) {
      setSelected(active.id);
      setRate(Number(active.rate));
    }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setSaving(true);
    await fetch("/api/v1/tax-rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, ruleId: selected, rate, active: true }),
    });
    setSaving(false);
    await load();
    alert("Tax rule updated.");
  }

  return (
    <Card className="p-6">
      <div className="text-lg font-extrabold">Tax Settings</div>
      <div className="mt-1 text-sm text-slate-500">Update your active GST/VAT rate (Admin+).</div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-700">Active Rule</label>
          <select className="input mt-2 w-full" value={selected} onChange={(e) => setSelected(e.target.value)}>
            {rules.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({Number(r.rate).toFixed(2)}%) {r.active ? "• active" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Rate (%)</label>
          <input className="input mt-2 w-full" type="number" step="0.01" min={0} max={100} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
      </div>
    </Card>
  );
}
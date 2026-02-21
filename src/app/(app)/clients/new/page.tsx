"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function NewClientPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData);

        // Filter out businessId (handled by backend/storage) but keep other fields
        const { businessId, ...payload } = data;

        const clientData: any = {
            ...payload,
            businessId: "", // Placeholder
        };

        try {
            if (USE_API) {
                await apiClient.createClient(clientData);
            } else {
                storage.createClient(clientData);
            }

            router.push("/clients");
            router.refresh();
        } catch (err: any) {
            console.error("Failed to create client", err);
            setError(err.message || "Failed to create client");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Client</h1>
                <p className="text-slate-500">Add a customer to bill</p>
            </div>

            <Card className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-1">
                            <label htmlFor="name" className="text-sm font-medium text-slate-700">
                                Client Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="name"
                                name="name"
                                required
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Acme Corp"
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="email" className="text-sm font-medium text-slate-700">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="billing@acme.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label htmlFor="phone" className="text-sm font-medium text-slate-700">
                            Phone Number
                        </label>
                        <input
                            id="phone"
                            name="phone"
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="+1 (555) 000-0000"
                        />
                    </div>

                    <div className="space-y-1">
                        <label htmlFor="address" className="text-sm font-medium text-slate-700">
                            Billing Address
                        </label>
                        <textarea
                            id="address"
                            name="address"
                            rows={3}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="123 Market St, San Francisco, CA"
                        />
                    </div>

                    <div className="space-y-1">
                        <label htmlFor="gstVatNumber" className="text-sm font-medium text-slate-700">
                            Tax ID / GSTIN
                        </label>
                        <input
                            id="gstVatNumber"
                            name="gstVatNumber"
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Optional Tax ID"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4">
                        <Link href="/clients">
                            <Button type="button" variant="ghost">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Create Client"}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}

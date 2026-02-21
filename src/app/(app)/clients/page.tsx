"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { storage } from "@/lib/local-storage";
import { auth } from "@/lib/local-auth";
import type { Client } from "@/lib/types";
import DataTable from "@/components/ui/DataTable";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export default function ClientsPage() {
    const router = useRouter();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Check authentication
        if (!auth.isAuthenticated()) {
            router.push("/login");
            return;
        }

        // Load clients
        async function loadClients() {
            try {
                setLoading(true);
                setError(null);

                if (USE_API) {
                    // Fetch from API
                    const data = await apiClient.getClients();
                    setClients(data);
                } else {
                    // Fetch from localStorage
                    const allClients = storage.getClients();
                    setClients(allClients);
                }
            } catch (err) {
                console.error('Failed to load clients:', err);
                setError(err instanceof Error ? err.message : 'Failed to load clients');

                // Fallback to localStorage on API error
                if (USE_API) {
                    const allClients = storage.getClients();
                    setClients(allClients);
                }
            } finally {
                setLoading(false);
            }
        }

        loadClients();
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-2 text-sm text-slate-500">Loading clients...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center max-w-md">
                    <div className="mb-4 text-red-500">
                        <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Failed to load clients</h3>
                    <p className="mt-1 text-sm text-slate-500">{error}</p>
                    <p className="mt-2 text-xs text-slate-400">
                        {USE_API ? 'Showing cached data from localStorage' : 'Please try again'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Clients</h1>
                    <p className="text-slate-500">Manage your customer base</p>
                </div>
                <Link href="/clients/new">
                    <Button>Add Client</Button>
                </Link>
            </div>

            <DataTable title={`All Clients (${clients.length})`}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-xs uppercase text-slate-500 bg-slate-50/50">
                            <tr className="border-b border-slate-200/60">
                                <th className="px-4 py-3 font-medium">Name</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">Phone</th>
                                <th className="px-4 py-3 font-medium text-right">Added</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client) => (
                                <tr key={client.id} className="border-b border-slate-200/40 last:border-b-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-4 py-4 font-semibold text-slate-900">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600 border border-blue-100">
                                                {client.name.slice(0, 2).toUpperCase()}
                                            </div>
                                            {client.name}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-slate-600">{client.email || "-"}</td>
                                    <td className="px-4 py-4 text-slate-600">{client.phone || "-"}</td>
                                    <td className="px-4 py-4 text-right text-slate-500">
                                        {new Date(client.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                            {clients.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="mb-3 h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-900">No clients yet</h3>
                                            <p className="mt-1 text-sm text-slate-500">Get started by creating a new client.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </DataTable>
        </div>
    );
}

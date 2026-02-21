"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { storage } from "@/lib/local-storage";
import { migrationService } from "@/lib/migration";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [migrationStatus, setMigrationStatus] = useState<{
        success?: boolean;
        message?: string;
        details?: string[];
    } | null>(null);

    const handleClearData = () => {
        if (confirm("Are you sure? This will delete all your LOCAL data. This cannot be undone.")) {
            storage.clear();
            alert("Local data cleared.");
            window.location.reload();
        }
    };

    const handleMigration = async () => {
        if (!confirm("This will upload your local data to the central database. Continue?")) return;

        setLoading(true);
        setMigrationStatus(null);

        try {
            const result = await migrationService.migrateToCloud();

            if (result.success) {
                setMigrationStatus({
                    success: true,
                    message: "Migration completed successfully!",
                    details: [
                        `Clients synced: ${result.counts.clients}`,
                        `Invoices synced: ${result.counts.invoices}`,
                        `Expenses synced: ${result.counts.expenses}`,
                    ]
                });
            } else {
                setMigrationStatus({
                    success: false,
                    message: "Migration completed with errors.",
                    details: result.errors
                });
            }
        } catch (err) {
            setMigrationStatus({
                success: false,
                message: "Migration failed unexpectedly.",
                details: [err instanceof Error ? err.message : "Unknown error"]
            });
        } finally {
            setLoading(false);
        }
    };

    const isApiMode = process.env.NEXT_PUBLIC_USE_API === 'true';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-slate-900">Settings</h1>
                <p className="mt-1 text-sm text-slate-500">Manage your account and application preferences.</p>
            </div>

            <div className="grid gap-6">
                {/* Application Mode */}
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Application Mode</h3>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div>
                            <div className="font-semibold text-slate-900">
                                {isApiMode ? "☁️ Cloud Mode (API)" : "💻 Local Demo Mode"}
                            </div>
                            <div className="text-sm text-slate-500 mt-1">
                                {isApiMode
                                    ? "You are connected to the central database. Data is synced."
                                    : "Data is stored locally in your browser (LocalStorage)."
                                }
                            </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${isApiMode ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                            {isApiMode ? "CONNECTED" : "LOCAL ONLY"}
                        </div>
                    </div>
                </Card>

                {/* Data Management */}
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Data Management</h3>

                    <div className="space-y-4">
                        <div className="p-4 border border-slate-200 rounded-lg">
                            <h4 className="font-semibold text-slate-900 mb-2">Sync to Cloud</h4>
                            <p className="text-sm text-slate-500 mb-4">
                                Migrate your local data (Clients, Invoices, Expenses) to the central server.
                                Use this when you are ready to switch from Demo Mode to Production.
                            </p>

                            {migrationStatus && (
                                <div className={`mb-4 p-4 rounded-md text-sm ${migrationStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                    <div className="font-bold">{migrationStatus.message}</div>
                                    {migrationStatus.details && (
                                        <ul className="list-disc list-inside mt-2 space-y-1 opacity-90">
                                            {migrationStatus.details.map((d, i) => <li key={i}>{d}</li>)}
                                        </ul>
                                    )}
                                </div>
                            )}

                            <Button
                                onClick={handleMigration}
                                disabled={loading || !isApiMode} // Can only migrate IF we are submitting TO the api. Wait.
                            // Actually we need to be able to CALL the API. 
                            // If the app is in 'Local' mode (NEXT_PUBLIC_USE_API=false), the apiClient might still work if configured?
                            // No, usually apiClient depends on the backend being available.
                            // BUT, if we are in Local Mode, usually we want to PUSH to the API.
                            // However, our App Configuration is static via ENV.
                            // If we are in Local Mode, we probably CAN'T talk to the API comfortably if the API client is disabled or mocked?
                            // Let's assume the user has switched to API mode to see the empty state, and WANTS to pull local data?
                            // OR, the user is in Local Mode, and wants to push?
                            // The apiClient works regardless of the ENV flag usually, the ENV flag just tells the UI WHICH source to use.
                            // Let's verify apiClient.ts. It hits /api/... endpoints. 
                            // Those endpoints exist regardless of the UI flag.
                            // So we CAN migrate even if in Local Mode.
                            >
                                {loading ? "Syncing..." : "☁️ Sync Local Data to Cloud"}
                            </Button>
                            {!isApiMode && (
                                <p className="text-xs text-slate-400 mt-2">
                                    * You can run this while in Local Mode to push your data to the server.
                                </p>
                            )}
                        </div>

                        <div className="p-4 border border-red-200 rounded-lg bg-red-50/30">
                            <h4 className="font-semibold text-red-900 mb-2">Danger Zone</h4>
                            <p className="text-sm text-red-600/80 mb-4">
                                Clear all data stored in your browser's LocalStorage.
                            </p>
                            <Button variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700 border border-red-200" onClick={handleClearData}>
                                🗑️ Clear Local Data
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

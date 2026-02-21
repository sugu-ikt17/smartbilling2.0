import { storage } from "./local-storage";
import { apiClient } from "./api-client";
import type { Client, Invoice, Expense, Business, InvoiceItem } from "./types";

export interface MigrationResult {
    success: boolean;
    counts: {
        clients: number;
        invoices: number;
        expenses: number;
    };
    errors: string[];
}

export const migrationService = {
    async migrateToCloud(): Promise<MigrationResult> {
        const result: MigrationResult = {
            success: false,
            counts: { clients: 0, invoices: 0, expenses: 0 },
            errors: [],
        };

        try {
            // 1. Get all local data
            const localClients = storage.getClients();
            const localInvoices = storage.getInvoices();
            const localExpenses = storage.getExpenses();
            const localBusiness = storage.getBusiness();

            // Map to store oldId -> newId mappings
            const clientMap = new Map<string, string>();

            // 2. Migrate Clients first (Dependencies)
            for (const client of localClients) {
                try {
                    // Determine names parts (simple split for demo)
                    const newClient = await apiClient.createClient({
                        name: client.name,
                        email: client.email,
                        phone: client.phone,
                        address: client.address,
                        gstVatNumber: client.gstVatNumber,
                        businessId: "", // Backend handles this
                    });

                    if (newClient && newClient.id) {
                        clientMap.set(client.id, newClient.id);
                        result.counts.clients++;
                    }
                } catch (err) {
                    console.error(`Failed to migrate client ${client.name}`, err);
                    result.errors.push(`Failed to migrate client: ${client.name}`);
                }
            }

            // 3. Migrate Invoices (Depend on Clients)
            for (const invoice of localInvoices) {
                try {
                    // Resolve new client ID
                    const newClientId = clientMap.get(invoice.clientId);

                    if (!newClientId) {
                        // If we couldn't migrate the client, we can't migrate the invoice nicely.
                        // Strategy: Skip or try keys? skipping for safety.
                        result.errors.push(`Skipped invoice #${invoice.number}: Client not found/migrated.`);
                        continue;
                    }

                    // Prepare invoice payload
                    // Note: Backend typically expects items to be part of creation or added separately.
                    // Our `apiClient.createInvoice` signature expects `Omit<Invoice, ...>`.
                    // We need to ensure `items` are included if the API supports it, or handle them.
                    // Looking at `api-client.ts`, `createInvoice` sends the whole object. 
                    // Assuming backend handles nested items.

                    const { id, createdAt, updatedAt, clientId, ...invoicePayload } = invoice;

                    await apiClient.createInvoice({
                        ...invoicePayload,
                        clientId: newClientId,
                    });

                    result.counts.invoices++;
                } catch (err) {
                    console.error(`Failed to migrate invoice ${invoice.number}`, err);
                    result.errors.push(`Failed to migrate invoice: ${invoice.number}`);
                }
            }

            // 4. Migrate Expenses (Independent)
            for (const expense of localExpenses) {
                try {
                    const { id, createdAt, updatedAt, ...expensePayload } = expense;
                    await apiClient.createExpense({
                        ...expensePayload,
                    });
                    result.counts.expenses++;
                } catch (err) {
                    console.error(`Failed to migrate expense`, err);
                    result.errors.push(`Failed to migrate expense: ${expense.category} - ${expense.amount}`);
                }
            }

            // 5. Update Business Settings (Optional)
            if (localBusiness) {
                try {
                    // We don't create a new business usually, we update the current user's business
                    // But we can update the details
                    await apiClient.updateBusiness({
                        name: localBusiness.name,
                        currency: localBusiness.currency,
                        gstVatNumber: localBusiness.gstVatNumber,
                        region: localBusiness.region
                    });
                } catch (err) {
                    console.warn("Failed to sync business settings", err);
                }
            }

            result.success = true;

        } catch (error) {
            console.error("Migration failed fatal", error);
            result.errors.push("Fatal migration error: " + (error instanceof Error ? error.message : String(error)));
            result.success = false;
        }

        return result;
    }
};

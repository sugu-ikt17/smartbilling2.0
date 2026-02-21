"use client";

import type { AppData, User, Business, Client, Invoice, Expense, PaymentReminder } from "./types";

const STORAGE_KEY = "smartbilling_data";

// Default/seed data
const getInitialData = (): AppData => ({
    user: {
        id: "user-1",
        email: "owner@demo.com",
        name: "Alex Morgan",
        role: "OWNER",
    },
    business: {
        id: "business-1",
        name: "SaaS Billing Co",
        region: "IN",
        currency: "INR",
        gstVatNumber: "27ABCDE1234F1Z5",
    },
    clients: [
        {
            id: "client-1",
            businessId: "business-1",
            name: "TechCorp Inc.",
            email: "billing@techcorp.com",
            phone: "+91 98765 43210",
            address: "123 Tech Street, Mumbai, India",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    ],
    invoices: [
        {
            id: "invoice-1",
            businessId: "business-1",
            clientId: "client-1",
            number: "INV-2026-001",
            status: "PENDING",
            issueDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
            subtotal: 1000,
            taxTotal: 180,
            total: 1180,
            currency: "INR",
            region: "IN",
            items: [
                {
                    id: "item-1",
                    description: "Consulting Services",
                    quantity: 1,
                    unitPrice: 1000,
                    taxRate: 18,
                    lineTotal: 1180,
                },
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    ],
    expenses: [
        {
            id: "expense-1",
            businessId: "business-1",
            date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
            category: "Software",
            amount: 2500,
            description: "Cloud hosting services",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            id: "expense-2",
            businessId: "business-1",
            date: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
            category: "Office Supplies",
            amount: 850,
            description: "Stationery and printing",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    ],
    paymentReminders: [],
    initialized: true,
});

export const storage = {
    // Get all data
    getData(): AppData {
        if (typeof window === "undefined") return getInitialData();

        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            const initial = getInitialData();
            this.setData(initial);
            return initial;
        }

        try {
            return JSON.parse(stored);
        } catch {
            return getInitialData();
        }
    },

    // Set all data
    setData(data: AppData): void {
        if (typeof window === "undefined") return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },

    // Initialize/reset data
    initialize(): void {
        this.setData(getInitialData());
    },

    // Clear all data
    clear(): void {
        if (typeof window === "undefined") return;
        localStorage.removeItem(STORAGE_KEY);
    },

    // Get current user
    getUser(): User | null {
        return this.getData().user;
    },

    // Set user
    setUser(user: User | null): void {
        const data = this.getData();
        data.user = user;
        this.setData(data);
    },

    // Get business
    getBusiness(): Business | null {
        return this.getData().business;
    },

    // Get all clients
    getClients(): Client[] {
        return this.getData().clients;
    },

    // Create client
    createClient(client: Omit<Client, "id" | "createdAt" | "updatedAt">): Client {
        const data = this.getData();
        const newClient: Client = {
            ...client,
            id: `client-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        data.clients.push(newClient);
        this.setData(data);
        return newClient;
    },

    // Update client
    updateClient(id: string, updates: Partial<Client>): void {
        const data = this.getData();
        const index = data.clients.findIndex((c) => c.id === id);
        if (index !== -1) {
            data.clients[index] = { ...data.clients[index], ...updates, updatedAt: new Date().toISOString() };
            this.setData(data);
        }
    },

    // Delete client
    deleteClient(id: string): void {
        const data = this.getData();
        data.clients = data.clients.filter((c) => c.id !== id);
        this.setData(data);
    },

    // Get all invoices
    getInvoices(): Invoice[] {
        return this.getData().invoices;
    },

    // Get single invoice
    getInvoice(id: string): Invoice | undefined {
        return this.getData().invoices.find((i) => i.id === id);
    },

    // Create invoice
    createInvoice(invoice: Omit<Invoice, "id" | "createdAt" | "updatedAt">): Invoice {
        const data = this.getData();
        const newInvoice: Invoice = {
            ...invoice,
            id: `invoice-${Date.now()}`,
            number: invoice.number || `INV-${new Date().getFullYear()}-${String(data.invoices.length + 1).padStart(3, '0')}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        data.invoices.push(newInvoice);
        this.setData(data);
        return newInvoice;
    },

    // Update invoice
    updateInvoice(id: string, updates: Partial<Invoice>): void {
        const data = this.getData();
        const index = data.invoices.findIndex((i) => i.id === id);
        if (index !== -1) {
            data.invoices[index] = { ...data.invoices[index], ...updates, updatedAt: new Date().toISOString() };
            this.setData(data);
        }
    },

    // Delete invoice
    deleteInvoice(id: string): void {
        const data = this.getData();
        data.invoices = data.invoices.filter((i) => i.id !== id);
        this.setData(data);
    },

    // Get all expenses
    getExpenses(): Expense[] {
        return this.getData().expenses || [];
    },

    // Create expense
    createExpense(expense: Omit<Expense, "id" | "createdAt" | "updatedAt">): Expense {
        const data = this.getData();
        const newExpense: Expense = {
            ...expense,
            id: `expense-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        if (!data.expenses) data.expenses = [];
        data.expenses.push(newExpense);
        this.setData(data);
        return newExpense;
    },

    // Update expense
    updateExpense(id: string, updates: Partial<Expense>): void {
        const data = this.getData();
        if (!data.expenses) return;
        const index = data.expenses.findIndex((e) => e.id === id);
        if (index !== -1) {
            data.expenses[index] = { ...data.expenses[index], ...updates, updatedAt: new Date().toISOString() };
            this.setData(data);
        }
    },

    // Delete expense
    deleteExpense(id: string): void {
        const data = this.getData();
        if (!data.expenses) return;
        data.expenses = data.expenses.filter((e) => e.id !== id);
        this.setData(data);
    },

    // Get all payment reminders
    getReminders(): PaymentReminder[] {
        return this.getData().paymentReminders || [];
    },

    // Create payment reminder
    createReminder(reminder: Omit<PaymentReminder, "id" | "createdAt">): PaymentReminder {
        const data = this.getData();
        const newReminder: PaymentReminder = {
            ...reminder,
            id: `reminder-${Date.now()}`,
            createdAt: new Date().toISOString(),
        };
        if (!data.paymentReminders) data.paymentReminders = [];
        data.paymentReminders.push(newReminder);
        this.setData(data);
        return newReminder;
    },

    // Update reminder
    updateReminder(id: string, updates: Partial<PaymentReminder>): void {
        const data = this.getData();
        if (!data.paymentReminders) return;
        const index = data.paymentReminders.findIndex((r) => r.id === id);
        if (index !== -1) {
            data.paymentReminders[index] = { ...data.paymentReminders[index], ...updates };
            this.setData(data);
        }
    },

    // Delete reminder
    deleteReminder(id: string): void {
        const data = this.getData();
        if (!data.paymentReminders) return;
        data.paymentReminders = data.paymentReminders.filter((r) => r.id !== id);
        this.setData(data);
    },

    // Get overdue invoices
    getOverdueInvoices(): Invoice[] {
        const invoices = this.getInvoices();
        const now = new Date().getTime();
        return invoices.filter((inv) => {
            const dueDate = new Date(inv.dueDate).getTime();
            return inv.status !== "PAID" && inv.status !== "CANCELLED" && dueDate < now;
        });
    },

    // Get GST summary
    getGSTSummary() {
        const invoices = this.getInvoices();
        const expenses = this.getExpenses();

        const taxCollected = invoices
            .filter((inv) => inv.status === "PAID")
            .reduce((sum, inv) => sum + inv.taxTotal, 0);

        const taxPending = invoices
            .filter((inv) => inv.status === "PENDING" || inv.status === "OVERDUE")
            .reduce((sum, inv) => sum + inv.taxTotal, 0);

        // Assuming 18% GST on expenses for input tax credit
        const inputTaxCredit = expenses.reduce((sum, exp) => sum + (exp.amount * 0.18), 0);

        return {
            taxCollected,
            taxPending,
            inputTaxCredit,
            taxPayable: taxCollected - inputTaxCredit,
        };
    },
};

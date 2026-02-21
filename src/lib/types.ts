// Data types for SmartBilling frontend-only version

export interface User {
    id: string;
    email: string;
    name: string;
    role: "OWNER" | "ADMIN" | "MEMBER";
}

export interface Business {
    id: string;
    name: string;
    region: string;
    currency: string;
    gstVatNumber?: string;
}

export interface Client {
    id: string;
    businessId: string;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    gstVatNumber?: string;
    createdAt: string;
    updatedAt: string;
}

export interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    lineTotal: number;
}

export interface Invoice {
    id: string;
    businessId: string;
    clientId: string;
    number: string;
    status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELLED";
    issueDate: string;
    dueDate: string;
    subtotal: number;
    taxTotal: number;
    total: number;
    currency: string;
    region: string;
    items: InvoiceItem[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Expense {
    id: string;
    businessId: string;
    date: string;
    category: string;
    amount: number;
    description: string;
    receiptUrl?: string;
    createdAt: string;
    updatedAt: string;
}

export interface PaymentReminder {
    id: string;
    invoiceId: string;
    reminderDate: string;
    status: "PENDING" | "SENT";
    sentAt?: string;
    createdAt: string;
}

export interface AppData {
    user: User | null;
    business: Business | null;
    clients: Client[];
    invoices: Invoice[];
    expenses: Expense[];
    paymentReminders: PaymentReminder[];
    initialized: boolean;
}

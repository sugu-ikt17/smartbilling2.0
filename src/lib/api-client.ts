import type { Invoice, Client, Expense, Business } from './types';

class ApiClient {
    private baseUrl = '/api';

    private async request<T>(
        endpoint: string,
        options?: RequestInit
    ): Promise<T> {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Request failed' }));
            throw new Error(error.error || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Invoices
    async getInvoices(): Promise<Invoice[]> {
        return this.request<Invoice[]>('/invoices');
    }

    async getInvoice(id: string): Promise<Invoice> {
        return this.request<Invoice>(`/invoices/${id}`);
    }

    async createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Promise<Invoice> {
        return this.request<Invoice>('/invoices', {
            method: 'POST',
            body: JSON.stringify(invoice),
        });
    }

    async updateInvoice(id: string, data: Partial<Invoice>): Promise<Invoice> {
        return this.request<Invoice>(`/invoices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteInvoice(id: string): Promise<void> {
        await this.request<{ success: boolean }>(`/invoices/${id}`, {
            method: 'DELETE',
        });
    }

    // Clients
    async getClients(): Promise<Client[]> {
        return this.request<Client[]>('/clients');
    }

    async getClient(id: string): Promise<Client> {
        return this.request<Client>(`/clients/${id}`);
    }

    async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
        return this.request<Client>('/clients', {
            method: 'POST',
            body: JSON.stringify(client),
        });
    }

    async updateClient(id: string, data: Partial<Client>): Promise<Client> {
        return this.request<Client>(`/clients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteClient(id: string): Promise<void> {
        await this.request<{ success: boolean }>(`/clients/${id}`, {
            method: 'DELETE',
        });
    }

    // Expenses
    async getExpenses(): Promise<Expense[]> {
        return this.request<Expense[]>('/expenses');
    }

    async createExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<Expense> {
        return this.request<Expense>('/expenses', {
            method: 'POST',
            body: JSON.stringify(expense),
        });
    }

    async deleteExpense(id: string): Promise<void> {
        await this.request<{ success: boolean }>(`/expenses/${id}`, {
            method: 'DELETE',
        });
    }

    // Business
    async getBusiness(): Promise<Business> {
        return this.request<Business>('/business');
    }

    async updateBusiness(data: Partial<Business>): Promise<Business> {
        return this.request<Business>('/business', {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    // Reports
    async getAnalytics(range: string = '30'): Promise<any> {
        return this.request<any>(`/reports/analytics?range=${range}`);
    }

    // Auth
    async getCurrentUser(): Promise<any> {
        return this.request<any>('/auth/me');
    }

    async signup(data: { name: string; email: string; password: string; businessName: string }): Promise<any> {
        return this.request<any>('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }
}

export const apiClient = new ApiClient();

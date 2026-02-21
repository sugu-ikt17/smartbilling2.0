"use client";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

import { storage } from "./local-storage";
import type { User } from "./types";

const SESSION_KEY = "smartbilling_session";

interface Session {
    user: User;
    expiresAt: number;
}

export const auth = {
    // Login with email/password
    login(email: string, password: string): User | null {
        // Simple validation - in real app would hash/compare
        // For demo, accept any password with the demo email
        if (email === "owner@demo.com" || email === "admin@demo.com") {
            const user = storage.getUser();
            if (user) {
                this.setSession(user);
                return user;
            }
        }
        return null;
    },

    // Logout
    logout(): void {
        if (typeof window === "undefined") return;
        localStorage.removeItem(SESSION_KEY);
        storage.setUser(null);
    },

    // Get current session
    getSession(): Session | null {
        if (typeof window === "undefined") return null;

        const stored = localStorage.getItem(SESSION_KEY);
        if (!stored) return null;

        try {
            const session: Session = JSON.parse(stored);

            // Check if session expired
            if (session.expiresAt < Date.now()) {
                this.logout();
                return null;
            }

            return session;
        } catch {
            return null;
        }
    },

    // Set session
    setSession(user: User): void {
        if (typeof window === "undefined") return;

        const session: Session = {
            user,
            expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
        };

        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        storage.setUser(user);
    },

    // Get current user
    getCurrentUser(): User | null {
        // In API mode, NextAuth handles auth — return a placeholder
        // The real user data comes from the API
        if (USE_API) {
            return { id: '', email: '', name: '', role: 'OWNER', createdAt: '', updatedAt: '' } as User;
        }
        const session = this.getSession();
        return session?.user || null;
    },

    // Check if user is authenticated
    isAuthenticated(): boolean {
        // In API mode, NextAuth middleware handles auth server-side
        if (USE_API) return true;
        return this.getSession() !== null;
    },
};

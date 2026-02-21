"use client";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

// Fallback local auth for non-API mode
import { auth as localAuth } from "@/lib/local-auth";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (USE_API) {
      // Use NextAuth for API mode
      try {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError("Invalid email or password");
          setIsLoading(false);
        } else if (result?.ok) {
          router.push("/dashboard");
          router.refresh();
        }
      } catch (err) {
        setError("An error occurred. Please try again.");
        setIsLoading(false);
      }
    } else {
      // Use local auth for localStorage mode
      const user = localAuth.login(email, password);

      if (user) {
        router.push("/dashboard");
      } else {
        setError("Invalid email or password. Try: owner@demo.com");
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center py-12">
      <div className="w-full">
        <div className="mb-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-extrabold">
            S
          </div>
          <div className="mt-4 text-2xl font-extrabold">SmartBilling</div>
          <div className="mt-1 text-sm text-slate-500">Professional Billing & Invoicing</div>
        </div>

        <Card className="w-full p-7">
          <div className="text-xl font-extrabold">Welcome back</div>
          <div className="mt-1 text-sm text-slate-500">Sign in to your billing dashboard</div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">Email Address</label>
              <input
                name="email"
                type="email"
                className="input mt-2 w-full"
                placeholder="owner@demo.com"
                defaultValue="owner@demo.com"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Password</label>
              </div>
              <input
                name="password"
                type="password"
                className="input mt-2 w-full"
                placeholder={USE_API ? "Enter password" : "Any password works for demo"}
                required
              />
            </div>

            <Button type="submit" className="w-full py-3" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In →"}
            </Button>
          </form>

          {!USE_API && (
            <div className="mt-4 text-center text-xs text-slate-500">
              Demo credentials: <strong>owner@demo.com</strong> (any password)
            </div>
          )}
        </Card>

        <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-500">
          <span>Secure 256-bit SSL</span>
          <span>PCI Compliant</span>
        </div>
      </div>
    </div>
  );
}
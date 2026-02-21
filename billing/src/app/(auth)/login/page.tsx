import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="mx-auto grid max-w-md place-items-center">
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

        <form action="/api/auth/signin/google" method="post" className="mt-5">
          <Button variant="secondary" className="w-full justify-center py-3">
            Sign in with Google
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <div className="text-xs text-slate-500">or</div>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form action="/api/auth/callback/credentials" method="post" className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Email Address</label>
            <input name="email" type="email" className="input mt-2 w-full" placeholder="name@company.com" required />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <Link href="/forgot" className="text-xs font-semibold text-[#2F7DFF]">
                Forgot password?
              </Link>
            </div>
            <input name="password" type="password" className="input mt-2 w-full" placeholder="••••••••" required />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" name="remember" className="h-4 w-4 rounded border-slate-300" />
            Keep me signed in
          </label>

          <Button className="w-full py-3">Sign In →</Button>
        </form>

        <div className="mt-6 border-t border-slate-200/70 pt-5 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-[#2F7DFF]">
            Create an account
          </Link>
        </div>
      </Card>

      <div className="mt-6 flex items-center gap-6 text-xs text-slate-500">
        <span>Secure 256-bit SSL</span>
        <span>PCI Compliant</span>
      </div>
    </div>
  );
}
import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="bg-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 pt-14 pb-10">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-semibold text-[#2F7DFF]">
              NEW: AUTOMATED RECURRING BILLING
            </div>

            <h1 className="mt-4 text-5xl font-extrabold tracking-tight text-slate-900">
              Smart Billing Made Simple
            </h1>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Automate your invoicing, track payments in real-time, and grow your business without the paperwork headache.
              Designed for modern small businesses.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[#2F7DFF] px-6 py-3 text-sm font-semibold text-white shadow-sm">
                Start Free Trial
              </Link>
              <button className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800">
                Watch Demo
              </button>
            </div>

            <div className="mt-6 flex items-center gap-3 text-sm text-slate-500">
              <div className="flex -space-x-2">
                <div className="h-7 w-7 rounded-full bg-slate-200" />
                <div className="h-7 w-7 rounded-full bg-slate-300" />
                <div className="h-7 w-7 rounded-full bg-slate-400" />
              </div>
              Trusted by 500+ small businesses
            </div>
          </div>

          <div className="relative">
            <div className="card p-6">
              <div className="h-64 w-full rounded-2xl bg-gradient-to-b from-[#BFE0FF] to-white border border-slate-200/60" />
            </div>

            <div className="card absolute -bottom-6 left-6 flex items-center gap-3 px-4 py-3">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-emerald-100 text-emerald-700 font-bold">✓</div>
              <div>
                <div className="text-xs text-slate-500">Payment Received</div>
                <div className="text-sm font-semibold">$1,250.00 from Acme Corp</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="text-xs font-semibold text-[#2F7DFF]">THE PROCESS</div>
        <h2 className="mt-2 text-4xl font-extrabold">3-step workflow</h2>
        <p className="mt-2 text-slate-600">Get started in minutes with our streamlined process designed to save you hours every week.</p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { t: "1. Create", d: "Pick a template and generate professional, branded invoices in seconds with our intuitive editor." },
            { t: "2. Send", d: "Deliver securely via email, SMS, or a direct link. Track exactly when your clients open the invoice." },
            { t: "3. Get Paid", d: "Give your clients the freedom to pay via Card, UPI, Apple Pay, or Bank Transfer instantly." },
          ].map((c) => (
            <div key={c.t} className="card p-6">
              <div className="h-10 w-10 rounded-2xl bg-[#EAF2FF]" />
              <div className="mt-4 font-bold">{c.t}</div>
              <p className="mt-2 text-sm text-slate-600">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="rounded-[28px] bg-[#2F7DFF] px-8 py-14 text-center text-white shadow-lg">
          <h3 className="text-4xl font-extrabold">Ready to simplify your billing?</h3>
          <p className="mt-3 text-white/90">
            Join over 500+ businesses growing with SmartBilling. No credit card required to start.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/signup" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#2F7DFF]">
              Start Free Trial
            </Link>
            <button className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white">
              Contact Sales
            </button>
          </div>
          <div className="mt-4 text-xs text-white/80">Free 14-day trial • No setup fees • Cancel anytime</div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
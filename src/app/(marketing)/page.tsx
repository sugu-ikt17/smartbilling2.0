import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32">
        <div className="absolute top-0 left-1/2 -ml-[40rem] -mt-16 w-[80rem] h-[30rem] bg-gradient-to-br from-blue-100/50 to-purple-100/50 blur-3xl rounded-full opacity-60 pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/50 px-3 py-1 text-xs font-semibold text-[#2F7DFF] mb-6 backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-[#2F7DFF] animate-pulse"></span>
              New: Automated Recurring Billing
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl mb-6">
              Billing made <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2F7DFF] to-indigo-600">effortless</span> for modern teams.
            </h1>

            <p className="mt-4 text-xl text-slate-600 leading-relaxed mb-8">
              Create professional invoices, automate reminders, and get paid faster.
              The all-in-one financial operating system for small businesses.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button className="h-12 px-8 text-base shadow-xl shadow-blue-500/20 w-full">Start Free 14-Day Trial</Button>
              </Link>
              <Link href="#demo" className="w-full sm:w-auto">
                <Button variant="outline" className="h-12 px-8 text-base w-full bg-white/50 backdrop-blur-sm hover:bg-white/80">View Live Demo</Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-slate-500">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-8 w-8 rounded-full border-2 border-white bg-slate-${i * 100 + 200}`} />
                ))}
              </div>
              <p>Trusted by <span className="font-semibold text-slate-900">500+</span> companies</p>
            </div>
          </div>

          <div className="mt-16 sm:mt-24 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 h-full w-full pointer-events-none"></div>
            <div className="rounded-2xl border border-slate-200/60 bg-white/50 p-2 shadow-2xl backdrop-blur-sm ring-1 ring-slate-900/10">
              <div className="rounded-xl bg-slate-50 border border-slate-200 aspect-[16/9] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-blue-50/50 to-transparent"></div>
                {/* Abstract UI Representation */}
                <div className="w-3/4 h-3/4 bg-white rounded-lg shadow-lg border border-slate-100 flex flex-col p-4">
                  <div className="h-6 w-1/3 bg-slate-100 rounded mb-4"></div>
                  <div className="flex gap-4 mb-4">
                    <div className="h-24 w-1/3 bg-blue-50 rounded border border-blue-100"></div>
                    <div className="h-24 w-1/3 bg-indigo-50 rounded border border-indigo-100"></div>
                    <div className="h-24 w-1/3 bg-emerald-50 rounded border border-emerald-100"></div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded border border-slate-100"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything you need to run your business</h2>
            <p className="mt-4 text-lg text-slate-600">Powerful features packaged in a simple, intuitive interface.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Smart Invoicing", desc: "Create brands invoices in seconds. recurring billing and auto-reminders included.", icon: "⚡" },
              { title: "Expense Tracking", desc: "Snap receipts and track expenses. Categorize instantly for tax time.", icon: "📊" },
              { title: "Client Portal", desc: "Give clients a dedicated portal to view history and pay invoices.", icon: "👥" },
              { title: "Global Payments", desc: "Accept credit cards, ACH, and UPI from anywhere in the world.", icon: "💳" },
              { title: "Financial Reports", desc: "Real-time P&L, cash flow statements, and tax summaries.", icon: "📈" },
              { title: "Team Collaboration", desc: "Invite your accountant or team members with custom permissions.", icon: "🔒" },
            ].map((feature, i) => (
              <div key={i} className="group relative rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:-translate-y-1">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl group-hover:bg-[#2F7DFF] group-hover:text-white transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-[2.5rem] bg-[#111827] px-8 py-16 md:px-16 md:py-20 overflow-hidden text-center shadow-2xl">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 h-[30rem] w-[30rem] rounded-full bg-[#2F7DFF] opacity-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-[30rem] w-[30rem] rounded-full bg-purple-600 opacity-20 blur-3xl"></div>

            <div className="relative z-10">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-4">
                Ready to take control of your finances?
              </h2>
              <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10">
                Join thousands of freelancers and agencies using SmartBilling to get paid faster.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/signup">
                  <Button className="h-14 px-8 text-lg bg-white text-slate-900 hover:bg-slate-100 border-none w-full sm:w-auto font-bold">
                    Start Free Trial
                  </Button>
                </Link>
                <Link href="#contact">
                  <Button variant="outline" className="h-14 px-8 text-lg border-slate-700 text-white hover:bg-slate-800 hover:text-white w-full sm:w-auto">
                    Talk to Sales
                  </Button>
                </Link>
              </div>
              <p className="mt-6 text-sm text-slate-400">No credit card required • Cancel anytime</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

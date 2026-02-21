import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function PricingPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <nav className="border-b border-slate-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F7DFF] text-white">
                                <span className="font-bold">S</span>
                            </div>
                            <span className="font-bold text-slate-900">SmartBilling</span>
                        </Link>
                        <div className="flex gap-4">
                            <Link href="/login" className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-[#2F7DFF]">
                                Login
                            </Link>
                            <Link href="/signup" className="px-4 py-2 text-sm font-semibold bg-[#2F7DFF] text-white rounded-lg hover:bg-[#1e5fd6]">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-1">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Simple, Transparent Pricing</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Choose the plan that's right for your business. No hidden fees, cancel anytime.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Free Plan */}
                        <div className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:shadow-xl transition-shadow">
                            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Starter</div>
                            <div className="text-5xl font-extrabold text-slate-900 mb-2">
                                Free
                            </div>
                            <p className="text-slate-600 mb-6">Perfect for getting started</p>
                            <Link
                                href="/signup"
                                className="block w-full px-6 py-3 text-center bg-slate-100 text-slate-900 font-semibold rounded-lg hover:bg-slate-200 transition-colors mb-8"
                            >
                                Get Started Free
                            </Link>
                            <ul className="space-y-3 text-sm">
                                {["Frontend-only storage", "Unlimited invoices", "Client management", "Expense tracking", "Basic reports"].map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span className="text-slate-700">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Pro Plan */}
                        <div className="bg-gradient-to-br from-[#2F7DFF] to-[#1e5fd6] p-8 rounded-2xl border-2 border-[#2F7DFF] hover:shadow-2xl transition-shadow relative">
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-xs font-bold">
                                MOST POPULAR
                            </div>
                            <div className="text-sm font-semibold text-blue-100 uppercase tracking-wide mb-2">Professional</div>
                            <div className="text-5xl font-extrabold text-white mb-2">
                                $29<span className="text-xl">/mo</span>
                            </div>
                            <p className="text-blue-100 mb-6">For growing businesses</p>
                            <Link
                                href="/signup"
                                className="block w-full px-6 py-3 text-center bg-white text-[#2F7DFF] font-semibold rounded-lg hover:bg-blue-50 transition-colors mb-8"
                            >
                                Start Free Trial
                            </Link>
                            <ul className="space-y-3 text-sm">
                                {[
                                    "Everything in Starter",
                                    "Cloud backup & sync",
                                    "Multi-user access",
                                    "Advanced analytics",
                                    "Payment recovery tools",
                                    "Priority support",
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <span className="text-blue-200">✓</span>
                                        <span className="text-white">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Enterprise Plan */}
                        <div className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:shadow-xl transition-shadow">
                            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Enterprise</div>
                            <div className="text-5xl font-extrabold text-slate-900 mb-2">
                                Custom
                            </div>
                            <p className="text-slate-600 mb-6">For large organizations</p>
                            <Link
                                href="/contact"
                                className="block w-full px-6 py-3 text-center bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-colors mb-8"
                            >
                                Contact Sales
                            </Link>
                            <ul className="space-y-3 text-sm">
                                {[
                                    "Everything in Professional",
                                    "Custom integrations",
                                    "Dedicated account manager",
                                    "SLA guarantee",
                                    "On-premise deployment",
                                    "Custom training",
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span className="text-slate-700">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="mt-16 text-center text-slate-600">
                        <p className="text-sm">
                            All plans include a <strong>14-day free trial</strong>. No credit card required.
                        </p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

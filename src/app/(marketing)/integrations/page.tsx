import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function IntegrationsPage() {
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
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Integrations</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Connect SmartBilling with your favorite tools and streamline your workflow.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
                        {[
                            { name: "Stripe", category: "Payments", status: "Available" },
                            { name: "PayPal", category: "Payments", status: "Available" },
                            { name: "QuickBooks", category: "Accounting", status: "Coming Soon" },
                            { name: "Xero", category: "Accounting", status: "Coming Soon" },
                            { name: "Slack", category: "Communication", status: "Available" },
                            { name: "Zapier", category: "Automation", status: "Available" },
                            { name: "Google Workspace", category: "Productivity", status: "Available" },
                            { name: "Mailchimp", category: "Marketing", status: "Coming Soon" },
                        ].map((integration, i) => (
                            <div
                                key={i}
                                className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-lg transition-all hover:scale-105"
                            >
                                <div className="h-12 w-12 bg-gradient-to-br from-[#2F7DFF] to-[#1e5fd6] rounded-lg mb-4 flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">{integration.name[0]}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">{integration.name}</h3>
                                <p className="text-sm text-slate-500 mb-2">{integration.category}</p>
                                <span
                                    className={`inline-block px-2 py-1 text-xs font-semibold rounded ${integration.status === "Available"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-orange-100 text-orange-700"
                                        }`}
                                >
                                    {integration.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="bg-gradient-to-r from-[#2F7DFF] to-[#1e5fd6] rounded-2xl p-12 text-center text-white">
                        <h2 className="text-3xl font-bold mb-4">Need a Custom Integration?</h2>
                        <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                            Our Enterprise plan includes custom integrations tailored to your business needs.
                        </p>
                        <Link
                            href="/contact"
                            className="inline-block px-8 py-4 bg-white text-[#2F7DFF] font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                        >
                            Contact Our Team
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

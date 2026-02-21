import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function FeaturesPage() {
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
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Powerful Features</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Everything you need to manage your billing, invoicing, and payments in one place.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
                        {[
                            {
                                icon: "📊",
                                title: "Smart Dashboard",
                                description: "Get a complete overview of your business with real-time analytics and insights.",
                            },
                            {
                                icon: "📝",
                                title: "Invoice Management",
                                description: "Create, send, and track professional invoices in seconds.",
                            },
                            {
                                icon: "💰",
                                title: "Payment Tracking",
                                description: "Monitor all payments and never miss a due date with automated reminders.",
                            },
                            {
                                icon: "👥",
                                title: "Client Management",
                                description: "Organize and manage all your client information in one centralized place.",
                            },
                            {
                                icon: "💸",
                                title: "Expense Tracking",
                                description: "Track business expenses by category and manage your budget effectively.",
                            },
                            {
                                icon: "📈",
                                title: "Reports & Analytics",
                                description: "Generate comprehensive reports with customizable date ranges and export options.",
                            },
                            {
                                icon: "🔔",
                                title: "Payment Recovery",
                                description: "Automated reminders and aging analysis to improve cash flow.",
                            },
                            {
                                icon: "🧾",
                                title: "GST/VAT Compliance",
                                description: "Automatic tax calculations and compliance reports for your region.",
                            },
                            {
                                icon: "💾",
                                title: "Local Storage",
                                description: "Your data stays on your device with no backend required.",
                            },
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
                                <div className="text-4xl mb-4">{feature.icon}</div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                                <p className="text-slate-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="text-center">
                        <Link
                            href="/signup"
                            className="inline-block px-8 py-4 bg-[#2F7DFF] text-white font-semibold rounded-lg hover:bg-[#1e5fd6] transition-all hover:shadow-lg hover:scale-105"
                        >
                            Start Using SmartBilling Free
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

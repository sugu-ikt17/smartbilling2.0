import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function ChangelogPage() {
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
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Changelog</h1>
                        <p className="text-xl text-slate-600">
                            See what's new in SmartBilling. We ship updates regularly.
                        </p>
                    </div>

                    <div className="space-y-12">
                        {/* Version 2.0 */}
                        <div className="border-l-4 border-[#2F7DFF] pl-6">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-3 py-1 bg-[#2F7DFF] text-white text-xs font-bold rounded-full">v2.0.0</span>
                                <span className="text-sm text-slate-500">February 6, 2026</span>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-3">Major Update: Full Feature Suite</h3>
                            <ul className="space-y-2 text-slate-700">
                                <li className="flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    <span><strong>Expenses Module:</strong> Track spending with categories and pie charts</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    <span><strong>GST/VAT Compliance:</strong> Automatic tax calculations and export</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    <span><strong>Payment Recovery:</strong> Overdue tracking with aging buckets</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    <span><strong>Reports & Analytics:</strong> Comprehensive business intelligence</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-600 mt-1">✓</span>
                                    <span><strong>Visual Enhancements:</strong> Smooth animations and hover effects</span>
                                </li>
                            </ul>
                        </div>

                        {/* Version 1.5 */}
                        <div className="border-l-4 border-slate-300 pl-6">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-3 py-1 bg-slate-600 text-white text-xs font-bold rounded-full">v1.5.0</span>
                                <span className="text-sm text-slate-500">February 5, 2026</span>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-3">Frontend-Only Conversion</h3>
                            <ul className="space-y-2 text-slate-700">
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-1">✓</span>
                                    <span>Converted to localStorage-based architecture</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-1">✓</span>
                                    <span>Removed backend dependencies</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-600 mt-1">✓</span>
                                    <span>Improved client-side authentication</span>
                                </li>
                            </ul>
                        </div>

                        {/* Version 1.0 */}
                        <div className="border-l-4 border-slate-300 pl-6">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-3 py-1 bg-slate-600 text-white text-xs font-bold rounded-full">v1.0.0</span>
                                <span className="text-sm text-slate-500">January 15, 2026</span>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-3">Initial Release</h3>
                            <ul className="space-y-2 text-slate-700">
                                <li className="flex items-start gap-2">
                                    <span className="text-purple-600 mt-1">✓</span>
                                    <span>Invoice creation and management</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-purple-600 mt-1">✓</span>
                                    <span>Client management system</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-purple-600 mt-1">✓</span>
                                    <span>Payment tracking</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-purple-600 mt-1">✓</span>
                                    <span>Dashboard with key metrics</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

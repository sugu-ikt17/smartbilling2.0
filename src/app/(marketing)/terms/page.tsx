import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function TermsPage() {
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
                    <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Terms of Service</h1>
                    <p className="text-slate-600 mb-12">Last updated: February 6, 2026</p>

                    <div className="prose prose-slate max-w-none">
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Acceptance of Terms</h2>
                            <p className="text-slate-700">
                                By accessing and using SmartBilling, you accept and agree to be bound by the terms and provisions of
                                this agreement. If you do not agree to these terms, please do not use our service.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Use License</h2>
                            <p className="text-slate-700 mb-4">
                                We grant you a limited, non-exclusive, non-transferable license to use SmartBilling for your business
                                purposes, subject to these terms.
                            </p>
                            <p className="text-slate-700 font-semibold mb-2">You may not:</p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-700">
                                <li>Modify or copy the materials</li>
                                <li>Use the materials for commercial purposes without authorization</li>
                                <li>Attempt to reverse engineer any software contained in SmartBilling</li>
                                <li>Remove any copyright or proprietary notations</li>
                                <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
                            </ul>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">3. User Account</h2>
                            <p className="text-slate-700 mb-4">
                                You are responsible for maintaining the confidentiality of your account credentials and for all
                                activities that occur under your account.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Payment Terms</h2>
                            <div className="space-y-4 text-slate-700">
                                <p>
                                    <strong>4.1 Subscription Fees:</strong> Paid plans are billed monthly or annually in advance.
                                </p>
                                <p>
                                    <strong>4.2 Free Trial:</strong> New users may be eligible for a 14-day free trial. No payment
                                    information is required during the trial period.
                                </p>
                                <p>
                                    <strong>4.3 Refunds:</strong> We offer refunds within 30 days of purchase if you're not satisfied
                                    with our service.
                                </p>
                                <p>
                                    <strong>4.4 Cancellation:</strong> You may cancel your subscription at any time. Your access will
                                    continue until the end of your current billing period.
                                </p>
                            </div>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Data Ownership</h2>
                            <p className="text-slate-700">
                                You retain all rights to the data you input into SmartBilling. We do not claim ownership of your
                                content. In our frontend-only version, your data is stored locally on your device.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Limitation of Liability</h2>
                            <p className="text-slate-700">
                                SmartBilling shall not be liable for any indirect, incidental, special, consequential, or punitive
                                damages resulting from your use or inability to use the service.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">7. Modifications</h2>
                            <p className="text-slate-700">
                                We reserve the right to modify these terms at any time. We will notify you of any changes by posting
                                the new terms on this page.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">8. Contact Information</h2>
                            <p className="text-slate-700">
                                Questions about the Terms of Service should be sent to{" "}
                                <a href="mailto:legal@smartbilling.com" className="text-[#2F7DFF] hover:underline">
                                    legal@smartbilling.com
                                </a>
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

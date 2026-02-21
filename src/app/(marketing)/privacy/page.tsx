import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function PrivacyPage() {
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
                    <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Privacy Policy</h1>
                    <p className="text-slate-600 mb-12">Last updated: February 6, 2026</p>

                    <div className="prose prose-slate max-w-none">
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Introduction</h2>
                            <p className="text-slate-700 mb-4">
                                At SmartBilling, we take your privacy seriously. This Privacy Policy explains how we collect, use,
                                disclose, and safeguard your information when you use our service.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Information We Collect</h2>
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 mb-2">2.1 Information You Provide</h3>
                                    <p className="text-slate-700">
                                        We collect information you provide directly, including your name, email address, business information,
                                        and any data you input into our platform.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 mb-2">2.2 Frontend-Only Storage</h3>
                                    <p className="text-slate-700">
                                        In our frontend-only version, all data is stored locally in your browser's localStorage. This means
                                        your data never leaves your device and is not transmitted to our servers.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 mb-2">2.3 Usage Information</h3>
                                    <p className="text-slate-700">
                                        We may collect information about how you access and use our service, including device information,
                                        browser type, and pages visited.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">3. How We Use Your Information</h2>
                            <ul className="list-disc pl-6 space-y-2 text-slate-700">
                                <li>To provide, maintain, and improve our services</li>
                                <li>To process transactions and send related information</li>
                                <li>To respond to your comments, questions, and customer service requests</li>
                                <li>To send you technical notices, updates, and support messages</li>
                                <li>To monitor and analyze trends, usage, and activities</li>
                            </ul>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Data Security</h2>
                            <p className="text-slate-700 mb-4">
                                We implement appropriate technical and organizational measures to protect your personal information.
                                However, no system is completely secure, and we cannot guarantee absolute security.
                            </p>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Your Rights</h2>
                            <p className="text-slate-700 mb-4">You have the right to:</p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-700">
                                <li>Access your personal data</li>
                                <li>Correct inaccurate data</li>
                                <li>Request deletion of your data</li>
                                <li>Object to processing of your data</li>
                                <li>Request data portability</li>
                            </ul>
                        </section>

                        <section className="mb-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Contact Us</h2>
                            <p className="text-slate-700">
                                If you have questions about this Privacy Policy, please contact us at{" "}
                                <a href="mailto:privacy@smartbilling.com" className="text-[#2F7DFF] hover:underline">
                                    privacy@smartbilling.com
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

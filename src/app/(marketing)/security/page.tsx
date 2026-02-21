import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function SecurityPage() {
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
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Security</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Your data security is our top priority. Learn how we keep your information safe.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
                        {[
                            {
                                icon: "🔒",
                                title: "Local Storage First",
                                description: "In our frontend-only version, your data stays on your device and never leaves your browser.",
                            },
                            {
                                icon: "🔐",
                                title: "Encryption",
                                description: "All data transmission uses industry-standard TLS encryption to protect your information.",
                            },
                            {
                                icon: "🛡️",
                                title: "Secure Authentication",
                                description: "Password hashing and secure session management protect your account access.",
                            },
                            {
                                icon: "👥",
                                title: "Access Control",
                                description: "Role-based permissions ensure only authorized users can access sensitive data.",
                            },
                            {
                                icon: "🔍",
                                title: "Regular Audits",
                                description: "We conduct regular security audits and penetration testing to identify vulnerabilities.",
                            },
                            {
                                icon: "📝",
                                title: "Compliance",
                                description: "We comply with GDPR, CCPA, and other data protection regulations.",
                            },
                        ].map((item, i) => (
                            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-lg transition-shadow">
                                <div className="text-4xl mb-4">{item.icon}</div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                                <p className="text-slate-600">{item.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-12">
                            <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Security Practices</h2>

                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Data Protection</h3>
                                    <p className="text-slate-700">
                                        We implement multiple layers of security controls to protect your data, including firewalls,
                                        intrusion detection systems, and regular security monitoring.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Infrastructure Security</h3>
                                    <p className="text-slate-700">
                                        Our infrastructure is hosted on industry-leading cloud providers with SOC 2 Type II certification
                                        and 99.9% uptime SLA.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Employee Training</h3>
                                    <p className="text-slate-700">
                                        All employees undergo regular security training and follow strict data handling procedures to
                                        protect your information.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xl font-semibold text-slate-900 mb-2">Incident Response</h3>
                                    <p className="text-slate-700">
                                        We maintain a comprehensive incident response plan and will notify you promptly in the unlikely
                                        event of a security breach.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 text-center">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4">Report a Security Issue</h2>
                            <p className="text-slate-700 mb-6">
                                If you discover a security vulnerability, please report it responsibly to{" "}
                                <a href="mailto:security@smartbilling.com" className="text-[#2F7DFF] hover:underline font-semibold">
                                    security@smartbilling.com
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

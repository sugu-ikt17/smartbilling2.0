import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function AboutPage() {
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
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">About SmartBilling</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            We're on a mission to simplify billing for businesses of all sizes.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 mb-20">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Story</h2>
                            <div className="space-y-4 text-slate-700">
                                <p>
                                    SmartBilling was founded in 2026 with a simple vision: make billing and invoicing accessible to everyone,
                                    without the complexity of traditional accounting software.
                                </p>
                                <p>
                                    We started as a small team of developers and designers who were frustrated with the existing billing
                                    solutions that were either too complex or too expensive for small businesses.
                                </p>
                                <p>
                                    Today, we serve thousands of businesses worldwide, helping them manage their invoicing, payments, and
                                    financial reporting with ease.
                                </p>
                            </div>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Values</h2>
                            <div className="space-y-4">
                                {[
                                    { title: "Simplicity", description: "We believe software should be intuitive and easy to use." },
                                    { title: "Privacy", description: "Your data is yours. We prioritize security and privacy." },
                                    { title: "Innovation", description: "We constantly improve and add features based on user feedback." },
                                    { title: "Accessibility", description: "Powerful tools should be available to businesses of all sizes." },
                                ].map((value, i) => (
                                    <div key={i} className="border-l-4 border-[#2F7DFF] pl-4">
                                        <h3 className="font-bold text-slate-900 mb-1">{value.title}</h3>
                                        <p className="text-slate-600">{value.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-12 text-center">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Join Our Team</h2>
                        <p className="text-slate-700 mb-6 max-w-2xl mx-auto">
                            We're always looking for talented individuals who share our passion for building great products.
                        </p>
                        <Link
                            href="/careers"
                            className="inline-block px-8 py-4 bg-[#2F7DFF] text-white font-semibold rounded-lg hover:bg-[#1e5fd6] transition-all hover:shadow-lg"
                        >
                            View Open Positions
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

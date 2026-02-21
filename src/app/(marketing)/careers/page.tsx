import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function CareersPage() {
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
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Join Our Team</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Help us build the future of billing software. Work with a talented team on meaningful problems.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {[
                            {
                                title: "Senior Frontend Developer",
                                location: "Remote",
                                type: "Full-time",
                                description: "Build beautiful, performant user interfaces using React and Next.js.",
                            },
                            {
                                title: "Product Designer",
                                location: "Remote / San Francisco",
                                type: "Full-time",
                                description: "Design intuitive experiences that make billing simple and delightful.",
                            },
                            {
                                title: "Backend Engineer",
                                location: "Remote",
                                type: "Full-time",
                                description: "Build scalable systems and APIs that power our billing platform.",
                            },
                            {
                                title: "Customer Success Manager",
                                location: "New York",
                                type: "Full-time",
                                description: "Help our customers succeed and grow their businesses with SmartBilling.",
                            },
                        ].map((job, i) => (
                            <div
                                key={i}
                                className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-lg transition-all hover:scale-[1.02]"
                            >
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-3">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">{job.title}</h3>
                                        <div className="flex gap-3 mt-2 text-sm text-slate-600">
                                            <span>📍 {job.location}</span>
                                            <span>•</span>
                                            <span>⏰ {job.type}</span>
                                        </div>
                                    </div>
                                    <Link
                                        href="/contact"
                                        className="px-6 py-2 bg-[#2F7DFF] text-white font-semibold rounded-lg hover:bg-[#1e5fd6] transition-colors text-center"
                                    >
                                        Apply Now
                                    </Link>
                                </div>
                                <p className="text-slate-700">{job.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 bg-gradient-to-r from-[#2F7DFF] to-[#1e5fd6] rounded-2xl p-12 text-white text-center">
                        <h2 className="text-3xl font-bold mb-4">Don't See a Fitting Role?</h2>
                        <p className="text-blue-100 mb-6">
                            We're always interested in hearing from talented people. Send us your resume and tell us how you can contribute.
                        </p>
                        <Link
                            href="/contact"
                            className="inline-block px-8 py-4 bg-white text-[#2F7DFF] font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                        >
                            Get In Touch
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

import Link from "next/link";
import Footer from "@/components/marketing/Footer";

export default function BlogPage() {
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
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Blog</h1>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                            Tips, guides, and insights on billing, invoicing, and growing your business.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                title: "10 Tips for Faster Invoice Payment",
                                category: "Best Practices",
                                date: "Feb 5, 2026",
                                excerpt: "Learn how to get paid faster with these proven strategies for invoice management.",
                            },
                            {
                                title: "Understanding GST/VAT Compliance",
                                category: "Finance",
                                date: "Feb 3, 2026",
                                excerpt: "A comprehensive guide to managing tax compliance for your business.",
                            },
                            {
                                title: "How to Choose Billing Software",
                                category: "Guides",
                                date: "Jan 28, 2026",
                                excerpt: "Key features to look for when selecting billing software for your business.",
                            },
                            {
                                title: "Automating Payment Reminders",
                                category: "Automation",
                                date: "Jan 25, 2026",
                                excerpt: "Save time and improve cash flow with automated payment reminder systems.",
                            },
                            {
                                title: "Client Management Best Practices",
                                category: "Best Practices",
                                date: "Jan 20, 2026",
                                excerpt: "Build stronger relationships and streamline communication with your clients.",
                            },
                            {
                                title: "Financial Reporting for Small Business",
                                category: "Finance",
                                date: "Jan 15, 2026",
                                excerpt: "Essential reports every small business owner should be tracking monthly.",
                            },
                        ].map((post, i) => (
                            <article
                                key={i}
                                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02]"
                            >
                                <div className="h-48 bg-gradient-to-br from-[#2F7DFF] to-[#1e5fd6]" />
                                <div className="p-6">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-2 py-1 bg-blue-100 text-[#2F7DFF] text-xs font-semibold rounded">
                                            {post.category}
                                        </span>
                                        <span className="text-xs text-slate-500">{post.date}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">{post.title}</h3>
                                    <p className="text-slate-600 text-sm mb-4">{post.excerpt}</p>
                                    <Link href="/blog" className="text-[#2F7DFF] font-semibold text-sm hover:underline">
                                        Read More →
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

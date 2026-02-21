import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 pt-16 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F7DFF] text-white">
                <span className="font-bold">S</span>
              </div>
              <span className="font-bold text-slate-900">SmartBilling</span>
            </div>
            <p className="max-w-xs text-sm text-slate-600">
              Simplifying billing for modern businesses. Invoicing, payments, and reporting in one place.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Product</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><Link href="/features" className="hover:text-[#2F7DFF]">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-[#2F7DFF]">Pricing</Link></li>
              <li><Link href="/integrations" className="hover:text-[#2F7DFF]">Integrations</Link></li>
              <li><Link href="/changelog" className="hover:text-[#2F7DFF]">Changelog</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Company</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><Link href="/about" className="hover:text-[#2F7DFF]">About Us</Link></li>
              <li><Link href="/careers" className="hover:text-[#2F7DFF]">Careers</Link></li>
              <li><Link href="/blog" className="hover:text-[#2F7DFF]">Blog</Link></li>
              <li><Link href="/contact" className="hover:text-[#2F7DFF]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Legal</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><Link href="/privacy" className="hover:text-[#2F7DFF]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#2F7DFF]">Terms of Service</Link></li>
              <li><Link href="/security" className="hover:text-[#2F7DFF]">Security</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 pt-8 flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} SmartBilling Inc. All rights reserved.</p>
          <div className="flex gap-6 text-slate-400 hover:text-slate-500">
            {/* Social icons placeholders */}
            <span className="h-5 w-5 bg-slate-200 rounded-full" />
            <span className="h-5 w-5 bg-slate-200 rounded-full" />
            <span className="h-5 w-5 bg-slate-200 rounded-full" />
          </div>
        </div>
      </div>
    </footer>
  );
}
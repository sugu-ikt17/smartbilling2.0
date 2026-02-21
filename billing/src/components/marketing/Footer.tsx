import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-extrabold">
            S
          </div>
          <div className="text-sm font-bold">SmartBilling</div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-slate-600">
          <Link href="/privacy" className="hover:text-slate-900">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-slate-900">Terms of Service</Link>
          <Link href="/help" className="hover:text-slate-900">Help Center</Link>
          <Link href="/contact" className="hover:text-slate-900">Contact</Link>
        </div>

        <div className="text-xs text-slate-500">© {new Date().getFullYear()} SmartBilling Inc.</div>
      </div>
    </footer>
  );
}
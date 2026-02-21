import Link from "next/link";
import Button from "@/components/ui/Button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#2F7DFF] to-[#0055FF] text-white shadow-md shadow-blue-500/20">
            <span className="text-lg font-bold leading-none">S</span>
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">SmartBilling</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/features" className="transition-colors hover:text-[#2F7DFF]">Features</Link>
          <Link href="/pricing" className="transition-colors hover:text-[#2F7DFF]">Pricing</Link>
          <Link href="/about" className="transition-colors hover:text-[#2F7DFF]">About</Link>
          <Link href="/blog" className="transition-colors hover:text-[#2F7DFF]">Blog</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" className="text-slate-600 hover:text-slate-900">Sign In</Button>
          </Link>
          <Link href="/signup">
            <Button className="shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95">Get Started</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
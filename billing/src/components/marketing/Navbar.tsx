import Link from "next/link";
import Button from "@/components/ui/Button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#2F7DFF] text-white font-extrabold">
            S
          </div>
          <span className="text-sm font-extrabold">SmartBilling</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
          <Link href="/#features" className="hover:text-slate-900">Features</Link>
          <Link href="/#pricing" className="hover:text-slate-900">Pricing</Link>
          <Link href="/#about" className="hover:text-slate-900">About</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="secondary" className="py-2.5">Login</Button>
          </Link>
          <Link href="/signup">
            <Button className="py-2.5">Sign Up</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
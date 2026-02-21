import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  pill?: boolean;
};

export default function Button({
  className,
  variant = "primary",
  pill = true,
  ...props
}: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 text-sm font-semibold transition-all focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed";

  const radius = pill ? "rounded-full" : "rounded-xl";

  const variants = {
    primary: "bg-[#2F7DFF] text-white shadow-sm hover:bg-[#2563EB] focus:ring-[#2F7DFF]/20 active:scale-[0.98]",
    secondary: "border border-slate-200 bg-white text-slate-900 shadow-sm hover:bg-slate-50 hover:border-slate-300 focus:ring-[#2F7DFF]/10 active:scale-[0.98]",
    outline: "border border-slate-200 bg-transparent text-slate-900 hover:bg-slate-50 focus:ring-[#2F7DFF]/10 active:scale-[0.98]",
    ghost: "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 focus:ring-slate-200/50",
  };

  return (
    <button
      className={clsx(base, radius, "px-5 py-3", variants[variant], className)}
      {...props}
    />
  );
}
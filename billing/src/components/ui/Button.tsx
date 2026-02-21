import clsx from "clsx";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  pill?: boolean;
};

export default function Button({
  className,
  variant = "primary",
  pill = true,
  ...props
}: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 text-sm font-semibold transition focus:outline-none focus:ring-4";
  const radius = pill ? "rounded-full" : "rounded-2xl";

  const styles =
    variant === "primary"
      ? "bg-[#2F7DFF] text-white shadow-sm hover:opacity-95 focus:ring-[#2F7DFF]/20"
      : variant === "secondary"
        ? "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 focus:ring-[#2F7DFF]/10"
        : "text-slate-700 hover:bg-slate-100";

  return (
    <button className={clsx(base, radius, "px-5 py-3", styles, className)} {...props} />
  );
}
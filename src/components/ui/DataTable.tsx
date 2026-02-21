import Card from "@/components/ui/Card";

export default function DataTable({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200/60 px-6 py-4">
        <div>
          <div className="text-sm font-bold">{title}</div>
          {subtitle && <div className="text-xs text-slate-500 mt-0.5">{subtitle}</div>}
        </div>
        <div>{right}</div>
      </div>
      <div className="px-6 py-4">{children}</div>
    </Card>
  );
}
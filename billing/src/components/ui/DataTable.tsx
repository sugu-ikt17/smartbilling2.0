import Card from "@/components/ui/Card";

export default function DataTable({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200/60 px-6 py-4">
        <div className="text-sm font-bold">{title}</div>
        <div>{right}</div>
      </div>
      <div className="px-6 py-4">{children}</div>
    </Card>
  );
}
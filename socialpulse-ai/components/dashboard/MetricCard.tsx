import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function MetricCard({
  label,
  value,
  delta,
  accentClass,
  isMock
}: {
  label: string;
  value: string;
  delta: number;
  accentClass: string;
  isMock: boolean;
}) {
  const positive = delta >= 0;
  return (
    <Card className="animate-fadeUp">
      <div className="flex items-start justify-between">
        <div className={`h-3 w-3 rounded-full ${accentClass}`} />
        {isMock ? <Badge className="bg-slate-200 text-slate-700">Demo</Badge> : null}
      </div>
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-2xl font-bold">{value}</p>
        <Badge className={positive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}>
          {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />} {Math.abs(delta)}%
        </Badge>
      </div>
    </Card>
  );
}

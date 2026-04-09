import { MetricCard } from "@/components/dashboard/MetricCard";
import type { PlatformMetric } from "@/shared/types";

const accents: Record<string, string> = {
  youtube: "bg-red-500",
  instagram: "bg-pink-500",
  facebook: "bg-blue-600",
  twitter: "bg-black"
};

export function PlatformCard({ name, metric }: { name: string; metric: PlatformMetric }) {
  return (
    <MetricCard
      label={name}
      value={Intl.NumberFormat().format(metric.followers)}
      delta={metric.delta}
      accentClass={accents[name]}
      isMock={metric.mode === "mock"}
    />
  );
}

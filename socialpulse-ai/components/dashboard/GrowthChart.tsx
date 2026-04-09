"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import type { AnalyticsSummary } from "@/shared/types";

export function GrowthChart({ summary }: { summary: AnalyticsSummary }) {
  const data = summary.platforms.youtube.trend.map((_, index) => ({
    day: `D${index + 1}`,
    growth:
      (summary.platforms.youtube.trend[index] ?? 0) +
      (summary.platforms.instagram.trend[index] ?? 0) +
      (summary.platforms.facebook.trend[index] ?? 0) +
      (summary.platforms.twitter.trend[index] ?? 0)
  }));

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Growth Chart</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="growth" fill="#4A90D9" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

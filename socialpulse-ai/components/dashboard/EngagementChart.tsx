"use client";

import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import type { AnalyticsSummary } from "@/shared/types";

export function EngagementChart({ summary }: { summary: AnalyticsSummary }) {
  const data = summary.platforms.youtube.trend.map((_, index) => ({
    day: `D${index + 1}`,
    youtube: summary.platforms.youtube.trend[index] ?? 0,
    instagram: summary.platforms.instagram.trend[index] ?? 0,
    facebook: summary.platforms.facebook.trend[index] ?? 0,
    twitter: summary.platforms.twitter.trend[index] ?? 0
  }));

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Engagement Overview</h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="youtube" stroke="#ef4444" fill="#ef444420" />
            <Area type="monotone" dataKey="instagram" stroke="#ec4899" fill="#ec489920" />
            <Area type="monotone" dataKey="facebook" stroke="#2563eb" fill="#2563eb20" />
            <Area type="monotone" dataKey="twitter" stroke="#0f172a" fill="#0f172a20" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

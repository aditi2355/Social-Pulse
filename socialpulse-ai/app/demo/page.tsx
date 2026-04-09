"use client";

import { DemoShell } from "@/components/demo/DemoShell";
import { PlatformCard } from "@/components/dashboard/PlatformCard";
import { EngagementChart } from "@/components/dashboard/EngagementChart";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { AITipsCard } from "@/components/dashboard/AITipsCard";
import { RecentContentFeed } from "@/components/dashboard/RecentContentFeed";
import { Card } from "@/components/ui/Card";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { demoSummary as summary } from "@/lib/demo-data";

export default function DemoPage() {
  return (
    <DemoShell title="Dashboard Demo">
      <div className="space-y-6">
        <DemoModeBanner storageKey="public-demo-banner-dismissed" />

        <Card>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold">See the product before signing in</h2>
              <p className="mt-1 text-sm text-slate-500">
                This is the real dashboard UI running in demo mode with representative analytics, AI tips, charts, and recent content activity.
              </p>
            </div>
            <div className="text-sm text-slate-500">All sections in the left nav are available in public demo mode now.</div>
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {Object.entries(summary.platforms).map(([platform, metric]) => (
            <PlatformCard key={platform} name={platform} metric={metric} />
          ))}
        </div>
        <p className="text-sm text-slate-500">Preview data refreshed recently</p>
        <EngagementChart summary={summary} />
        <div className="grid gap-6 xl:grid-cols-2">
          <GrowthChart summary={summary} />
          <AITipsCard tips={summary.aiTips} />
        </div>
        <RecentContentFeed items={summary.recentContent} />
      </div>
    </DemoShell>
  );
}

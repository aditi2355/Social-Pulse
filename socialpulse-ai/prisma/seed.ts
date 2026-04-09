import { hashSync } from "bcryptjs";
import { prisma } from "@/lib/server/prisma";
import { logger } from "@/lib/logger";

function randomVariance(seed: number) {
  return ((seed * 17) % 11) - 5;
}

function buildAnalyticsRows(userId: string) {
  const rows: Array<{
    userId: string;
    platform: string;
    date: Date;
    metrics: {
      followers: number;
      views: number;
      engagement: number;
      engagementRate: number;
      impressions: number;
      postCount: number;
      trend: number[];
      delta: number;
      mode: "mock";
    };
  }> = [];
  const today = new Date();

  for (let day = 29; day >= 0; day -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - day);
    const variance = randomVariance(day);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const followers = 12400 + (29 - day) * 15 + variance;
    const views = (isWeekend ? 800 : 1200) + ((29 - day) % 7) * 180 + variance * 20;
    const engagementRate = 4 + (((29 - day) % 5) * 0.8);
    const engagement = Number((views * (engagementRate / 100)).toFixed(2));
    const impressions = Math.round(views * 1.9);

    rows.push({
      userId,
      platform: "youtube",
      date,
      metrics: {
        followers,
        views,
        engagement,
        engagementRate,
        impressions,
        postCount: 1,
        trend: [Math.max(0, views - 120), views - 60, views, views + 30],
        delta: Number((engagementRate - 4).toFixed(1)),
        mode: "mock"
      }
    });
  }

  return rows;
}

async function main() {
  const notificationClient = prisma as typeof prisma & {
    notification: {
      deleteMany: (args?: unknown) => Promise<unknown>;
      create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
    };
    apiQuotaUsage: {
      deleteMany: (args?: unknown) => Promise<unknown>;
    };
  };

  await notificationClient.notification.deleteMany();
  await notificationClient.apiQuotaUsage.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.idea.deleteMany();
  await prisma.analyticsSnapshot.deleteMany();
  await prisma.linkedPlatform.deleteMany();
  await prisma.user.deleteMany({
    where: { email: "demo@socialpulse.ai" }
  });

  const user = await prisma.user.create({
    data: {
      email: "demo@socialpulse.ai",
      username: "DemoCreator",
      passwordHash: hashSync("Demo1234!", 12),
      niches: ["Tech", "Gaming"],
      onboardingComplete: true,
      lastSyncedAt: new Date(),
      lastSyncStatus: "success",
      platforms: {
        create: {
          platform: "youtube",
          platformUserId: "demo-youtube-user",
          accessToken: "seed-token",
          tokenStatus: "active",
          status: "active"
        }
      }
    }
  });

  await prisma.analyticsSnapshot.createMany({
    data: buildAnalyticsRows(user.id)
  });

  const ideas = [
    ["youtube", "Video", "5 AI tools every creator should test this month"],
    ["youtube", "Short", "3 title hooks that instantly improve click-through"],
    ["instagram", "Reel", "What gamers can teach creators about retention"],
    ["twitter", "Thread", "7 learnings from 30 days of publishing"],
    ["youtube", "Video", "How I review analytics without overreacting"],
    ["instagram", "Post", "Carousel: my weekly creator planning system"],
    ["twitter", "Thread", "Why your best ideas should become multi-platform series"],
    ["youtube", "Video", "Testing upload timing with a small audience"],
    ["instagram", "Reel", "One workflow change that doubled my output"],
    ["twitter", "Post", "Quick take: creators should track saves, not just likes"]
  ] as const;

  for (const [platform, format, title] of ideas) {
    await prisma.idea.create({
      data: {
        userId: user.id,
        platform,
        format,
        title,
        description: `A practical ${format.toLowerCase()} idea tailored for ${platform} with a clear hook and audience takeaway.`,
        hook: "A timely angle with a clear creator takeaway.",
        niche: platform === "youtube" ? "Tech" : "Gaming",
        saved: true,
        used: false
      }
    });
  }

  const notifications = [
    {
      type: "trend_alert",
      title: "Tech trend is surging",
      message: "AI workflow content is spiking in discovery feeds right now.",
      read: false
    },
    {
      type: "performance_milestone",
      title: "New milestone reached",
      message: "Your latest YouTube video crossed 10K views.",
      read: true
    },
    {
      type: "quota_warning",
      title: "X quota warning",
      message: "You are approaching the X API limit for this month.",
      read: false
    },
    {
      type: "sync_failed",
      title: "Background sync failed",
      message: "We could not refresh one of your providers during the last sync window.",
      read: true
    },
    {
      type: "reauth_required",
      title: "Instagram needs attention",
      message: "Reconnect Instagram to resume analytics updates.",
      read: false
    }
  ] as const;

  for (const item of notifications) {
    await notificationClient.notification.create({
      data: {
        userId: user.id,
        ...item
      }
    });
  }
}

main()
  .catch((error) => {
    logger.error({ err: error }, "Seed execution failed");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

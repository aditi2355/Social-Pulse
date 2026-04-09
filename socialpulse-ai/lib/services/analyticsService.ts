import analyticsFixture from "@/lib/mocks/analytics.json";
import type { JsonValue } from "@prisma/client/runtime/library";
import { getOpenAI, OPENAI_MODEL } from "@/lib/server/openai";
import { prisma } from "@/lib/server/prisma";
import { redis } from "@/lib/server/redis";
import { logger } from "@/lib/logger";
import type { AnalyticsSummary, PlatformName, PlatformMetric, RecentContentItem } from "@/shared/types";

const EMPTY_METRIC: PlatformMetric = {
  followers: 0,
  views: 0,
  engagement: 0,
  engagementRate: 0,
  impressions: 0,
  postCount: 0,
  trend: [],
  delta: 0,
  mode: "mock"
};

async function getAITips(userId: string, niches: string[], summary: AnalyticsSummary) {
  const cacheKey = `aitips:${userId}`;
  const cached = redis ? await redis.get<string[]>(cacheKey) : null;
  if (cached?.length) {
    return cached;
  }

  if (!process.env.OPENAI_API_KEY) {
    return analyticsFixture.aiTips;
  }

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a social media strategist. Return JSON only with a `tips` array of exactly 3 concise, data-aware recommendations."
        },
        {
          role: "user",
          content: JSON.stringify({
            niches,
            platforms: summary.platforms
          })
        }
      ]
    });

    const parsed = JSON.parse(completion.choices[0]?.message.content ?? "{\"tips\":[]}") as { tips?: string[] };
    const tips = parsed.tips?.slice(0, 3) ?? analyticsFixture.aiTips;
    if (redis) {
      await redis.set(cacheKey, tips, { ex: 60 * 60 * 6 });
    }
    return tips;
  } catch (error) {
    logger.error({ err: error, userId }, "Failed to generate AI tips");
    return analyticsFixture.aiTips;
  }
}

type SnapshotMetrics = {
  followers: number;
  views: number;
  engagement: number;
  engagementRate: number;
  impressions: number;
  postCount: number;
  trend: number[];
  delta: number;
  mode: "mock" | "live";
};

function parseSnapshotMetrics(metrics: JsonValue): SnapshotMetrics {
  const fallback: SnapshotMetrics = {
    followers: 0,
    views: 0,
    engagement: 0,
    engagementRate: 0,
    impressions: 0,
    postCount: 0,
    trend: [],
    delta: 0,
    mode: "mock"
  };

  if (!metrics || typeof metrics !== "object" || Array.isArray(metrics)) {
    return fallback;
  }

  const value = metrics as Record<string, JsonValue>;

  return {
    followers: typeof value.followers === "number" ? value.followers : 0,
    views: typeof value.views === "number" ? value.views : 0,
    engagement: typeof value.engagement === "number" ? value.engagement : 0,
    engagementRate: typeof value.engagementRate === "number" ? value.engagementRate : 0,
    impressions: typeof value.impressions === "number" ? value.impressions : 0,
    postCount: typeof value.postCount === "number" ? value.postCount : 0,
    trend:
      Array.isArray(value.trend) && value.trend.every((item) => typeof item === "number")
        ? (value.trend as number[])
        : [],
    delta: typeof value.delta === "number" ? value.delta : 0,
    mode: value.mode === "live" ? "live" : "mock"
  };
}

export async function getAnalyticsSummary(userId: string, niches: string[]): Promise<AnalyticsSummary> {
  const cacheKey = `summary:${userId}`;
  const cached = redis ? await redis.get<AnalyticsSummary>(cacheKey) : null;
  if (cached) {
    return cached;
  }

  const [latestSnapshots, linkedPlatforms, user] = await Promise.all([
    prisma.analyticsSnapshot.findMany({
      where: { userId },
      orderBy: { date: "desc" }
    }),
    prisma.linkedPlatform.findMany({
      where: { userId }
    }),
    prisma.user.findUnique({
      where: { id: userId }
    })
  ]);
  const typedUser = user as (typeof user & { lastSyncedAt?: Date | null; lastSyncStatus?: string }) | null;
  if (!latestSnapshots.length) {
    await seedAnalyticsSnapshots(userId);
    const summary: AnalyticsSummary = {
      ...(analyticsFixture as AnalyticsSummary),
      dataMode: "mock",
      platformStatuses: {
        youtube: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
        instagram: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
        facebook: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
        twitter: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false }
      },
      lastSyncedAt: typedUser?.lastSyncedAt?.toISOString() ?? null,
      lastSyncStatus: (typedUser?.lastSyncStatus as "success" | "failed" | "never" | undefined) ?? "never"
    };
    if (redis) {
      await redis.set(cacheKey, summary, { ex: 60 * 30 });
    }
    return summary;
  }

  const platforms = latestSnapshots.reduce<Record<string, PlatformMetric>>((accumulator, snapshot) => {
    const parsedMetrics = parseSnapshotMetrics(snapshot.metrics);
    if (!accumulator[snapshot.platform]) {
      accumulator[snapshot.platform] = {
        followers: parsedMetrics.followers,
        views: parsedMetrics.views,
        engagement: parsedMetrics.engagement,
        engagementRate: parsedMetrics.engagementRate,
        impressions: parsedMetrics.impressions,
        postCount: parsedMetrics.postCount,
        trend: parsedMetrics.trend,
        delta: parsedMetrics.delta,
        mode: parsedMetrics.mode
      };
    }
    return accumulator;
  }, {});

  const summary: AnalyticsSummary = {
    mode: latestSnapshots.some((item) => parseSnapshotMetrics(item.metrics).mode === "live") ? "live" : "mock",
    dataMode: latestSnapshots.some((item) => parseSnapshotMetrics(item.metrics).mode === "live") ? "live" : "mock",
    platforms: {
      youtube: platforms.youtube ?? EMPTY_METRIC,
      instagram: platforms.instagram ?? EMPTY_METRIC,
      facebook: platforms.facebook ?? EMPTY_METRIC,
      twitter: platforms.twitter ?? EMPTY_METRIC
    } as Record<PlatformName, PlatformMetric>,
    recentContent: analyticsFixture.recentContent as RecentContentItem[],
    aiTips: analyticsFixture.aiTips,
    platformStatuses: {
      youtube: buildPlatformStatus("youtube", linkedPlatforms),
      instagram: buildPlatformStatus("instagram", linkedPlatforms),
      facebook: buildPlatformStatus("facebook", linkedPlatforms),
      twitter: buildPlatformStatus("twitter", linkedPlatforms)
    },
    lastSyncedAt: typedUser?.lastSyncedAt?.toISOString() ?? null,
    lastSyncStatus: (typedUser?.lastSyncStatus as "success" | "failed" | "never" | undefined) ?? "never"
  };

  summary.aiTips = await getAITips(userId, niches, summary);

  if (redis) {
    await redis.set(cacheKey, summary, { ex: 60 * 30 });
  }

  return summary;
}

function buildPlatformStatus(
  platform: PlatformName,
  linkedPlatforms: Array<{ platform: string; status: string; tokenStatus: string }>
) {
  const linked = linkedPlatforms.find((item) => item.platform === platform);
  return {
    connected: Boolean(linked && linked.status === "active"),
    status: (linked?.status as "active" | "disconnected" | undefined) ?? "disconnected",
    tokenStatus: (linked?.tokenStatus as "active" | "expired" | "revoked" | undefined) ?? "active",
    reauthRequired: linked?.tokenStatus === "expired"
  };
}

export async function seedAnalyticsSnapshots(userId: string) {
  for (const [platform, metrics] of Object.entries(analyticsFixture.platforms)) {
    await prisma.analyticsSnapshot.create({
      data: {
        userId,
        platform,
        date: new Date(),
        metrics: {
          followers: metrics.followers,
          views: metrics.views,
          engagement: metrics.engagement,
          engagementRate: metrics.engagementRate,
          impressions: metrics.impressions,
          postCount: metrics.postCount,
          trend: metrics.trend,
          delta: metrics.delta,
          mode: "mock"
        }
      }
    });
  }
}

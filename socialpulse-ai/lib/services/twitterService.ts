import { prisma } from "@/lib/server/prisma";
import { redis } from "@/lib/server/redis";
import { createNotification } from "@/lib/server/notifications";
import { getMonthRange, handlePlatformAuthFailure } from "@/lib/services/platformUtils";

const TWITTER_READ_LIMIT = 500_000;
const TWITTER_WRITE_LIMIT = 1_500;

export async function trackTwitterQuotaUsage(userId: string, callType: "read" | "write") {
  const { start, end } = getMonthRange();
  const quotaClient = prisma as typeof prisma & {
    apiQuotaUsage: {
      upsert: (args: {
        where: { id: string };
        update: { callCount: { increment: number } };
        create: {
          id: string;
          userId: string;
          platform: string;
          callCount: number;
          periodStart: Date;
          periodEnd: Date;
        };
      }) => Promise<{ callCount: number }>;
    };
  };
  const usage = await quotaClient.apiQuotaUsage.upsert({
    where: {
      id: `${userId}-twitter-${callType}-${start.toISOString()}`
    },
    update: {
      callCount: {
        increment: 1
      }
    },
    create: {
      id: `${userId}-twitter-${callType}-${start.toISOString()}`,
      userId,
      platform: `twitter_${callType}`,
      callCount: 1,
      periodStart: start,
      periodEnd: end
    }
  });

  const limit = callType === "write" ? TWITTER_WRITE_LIMIT : TWITTER_READ_LIMIT;
  if (usage.callCount / limit >= 0.8) {
    const ttl = Math.max(60, Math.floor((end.getTime() - Date.now()) / 1000));
    if (redis) {
      await redis.set(`quota:warning:${userId}:twitter`, { callType, count: usage.callCount, limit }, { ex: ttl });
    }
    await createNotification({
      userId,
      type: "quota_warning",
      title: "Approaching X API limit",
      message: "You're approaching the X API limit for this month. Posting and analytics may stop working soon."
    });
  }

  return usage;
}

export async function getTwitterAnalyticsForUser(userId: string, accessToken: string) {
  await trackTwitterQuotaUsage(userId, "read");
  const response = await fetch("https://api.twitter.com/2/users/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const authFailure = await handlePlatformAuthFailure({
      userId,
      platform: "twitter",
      responseStatus: response.status
    });
    if (authFailure) {
      return authFailure;
    }
    throw new Error("TWITTER_FETCH_FAILED");
  }

  return {
    platformStatus: "active" as const
  };
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { redis } from "@/lib/server/redis";
import { createNotification } from "@/lib/server/notifications";
import { getAnalyticsSummary } from "@/lib/services/analyticsService";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid cron secret."
        }
      },
      { status: 401 }
    );
  }

  const users = await prisma.user.findMany({
    include: {
      platforms: true
    }
  });

  let synced = 0;
  let failed = 0;

  for (const user of users) {
    const typedUser = user as typeof user & {
      lastSyncedAt?: Date | null;
      lastSyncStatus?: string;
    };
    const activePlatforms = user.platforms.filter((platform) => platform.status === "active");
    if (!activePlatforms.length) {
      continue;
    }

    try {
      await getAnalyticsSummary(typedUser.id, typedUser.niches ?? []);
      await prisma.user.update({
        where: { id: typedUser.id },
        data: {
          lastSyncedAt: new Date(),
          lastSyncStatus: "success"
        }
      });
      if (redis) {
        await redis.del(`summary:${typedUser.id}`);
      }
      synced += 1;
    } catch (error) {
      logger.error({ err: error, userId: typedUser.id }, "Cron sync failed for user");
      await prisma.user.update({
        where: { id: typedUser.id },
        data: {
          lastSyncStatus: "failed"
        }
      });
      await createNotification({
        userId: typedUser.id,
        type: "sync_failed",
        title: "Background sync failed",
        message: "Last sync failed. We'll retry automatically, or you can refresh manually."
      });
      failed += 1;
    }
  }

  return NextResponse.json({ synced, failed });
}

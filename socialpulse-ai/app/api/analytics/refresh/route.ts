import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { redis } from "@/lib/server/redis";
import { prisma } from "@/lib/server/prisma";
import { getAnalyticsSummary } from "@/lib/services/analyticsService";

export async function POST() {
  try {
    const session = await requireAuth();
    if (redis) {
      await redis.del(`summary:${session.id}`);
    }
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    const summary = await getAnalyticsSummary(session.id, user?.niches ?? []);
    await prisma.user.update({
      where: { id: session.id },
      data: {
        lastSyncedAt: new Date(),
        lastSyncStatus: "success"
      }
    });
    return NextResponse.json(summary);
  } catch (error) {
    const session = await requireAuth().catch(() => null);
    if (session) {
      await prisma.user
        .update({
          where: { id: session.id },
          data: {
            lastSyncStatus: "failed"
          }
        })
        .catch(() => null);
    }
    return handleRouteError(error);
  }
}

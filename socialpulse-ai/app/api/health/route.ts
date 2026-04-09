import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { redis } from "@/lib/server/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "ok" | "error" = "ok";
  let redisStatus: "ok" | "error" = "ok";
  let lastCronRun: string | null = null;
  let lastCronStatus: "success" | "failed" | "never" = "never";

  try {
    await prisma.$queryRaw`SELECT 1`;
    const user = (await prisma.user.findFirst({
      orderBy: { updatedAt: "desc" }
    })) as
      | ({
          lastSyncedAt?: Date | null;
          lastSyncStatus?: "success" | "failed" | "never";
        } & Record<string, unknown>)
      | null;
    lastCronRun = user?.lastSyncedAt?.toISOString() ?? null;
    lastCronStatus = user?.lastSyncStatus ?? "never";
  } catch {
    database = "error";
  }

  try {
    if (redis) {
      await redis.ping();
    }
  } catch {
    redisStatus = "error";
  }

  return NextResponse.json({
    status: database === "ok" && redisStatus === "ok" ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      database,
      redis: redis ? redisStatus : "error",
      lastCronRun,
      lastCronStatus
    }
  });
}

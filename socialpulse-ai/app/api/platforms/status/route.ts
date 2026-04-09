import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import type { PlatformName } from "@/shared/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
    const linkedPlatforms = (await prisma.linkedPlatform.findMany({
      where: { userId: user.id }
    })) as Array<{ platform: string; status?: string; tokenStatus?: string; disconnectedAt?: Date | null }>;

    const platforms: PlatformName[] = ["youtube", "instagram", "facebook", "twitter"];
    return NextResponse.json({
      platforms: platforms.map((platform) => ({
        platform,
        connected: linkedPlatforms.some((item) => item.platform === platform && item.status === "active"),
        status: linkedPlatforms.find((item) => item.platform === platform)?.status ?? "disconnected",
        tokenStatus: linkedPlatforms.find((item) => item.platform === platform)?.tokenStatus ?? "active",
        disconnectedAt: linkedPlatforms.find((item) => item.platform === platform)?.disconnectedAt ?? null
      }))
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

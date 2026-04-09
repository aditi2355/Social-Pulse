import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError, errorResponse } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import type { PlatformName } from "@/shared/types";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { platform: PlatformName } }
) {
  try {
    const user = await requireAuth();
    const platformClient = prisma as typeof prisma & {
      linkedPlatform: {
        updateMany: (args: {
          where: { userId: string; platform: PlatformName };
          data: { status: string; disconnectedAt: Date };
        }) => Promise<unknown>;
      };
    };
    await platformClient.linkedPlatform.updateMany({
      where: {
        userId: user.id,
        platform: params.platform
      },
      data: {
        status: "disconnected",
        disconnectedAt: new Date()
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { platform: PlatformName } }
) {
  try {
    const user = await requireAuth();
    const { confirm } = (await request.json()) as { confirm?: boolean };
    if (!confirm) {
      return errorResponse("VALIDATION_ERROR", "Confirmation required.", undefined, 400);
    }

    await prisma.analyticsSnapshot.deleteMany({
      where: {
        userId: user.id,
        platform: params.platform
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

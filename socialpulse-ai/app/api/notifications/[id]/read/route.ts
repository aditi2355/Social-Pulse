import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const notificationClient = prisma as typeof prisma & {
      notification: {
        updateMany: (args: {
          where: { id: string; userId: string };
          data: { read: boolean };
        }) => Promise<unknown>;
      };
    };
    await notificationClient.notification.updateMany({
      where: { id: params.id, userId: user.id },
      data: { read: true }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

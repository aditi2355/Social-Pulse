import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";

export async function PATCH() {
  try {
    const user = await requireAuth();
    const notificationClient = prisma as typeof prisma & {
      notification: {
        updateMany: (args: {
          where: { userId: string; read: boolean };
          data: { read: boolean };
        }) => Promise<unknown>;
      };
    };
    await notificationClient.notification.updateMany({
      where: { userId: user.id, read: false },
      data: { read: true }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

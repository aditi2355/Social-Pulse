import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
    const notificationClient = prisma as typeof prisma & {
      notification: {
        findMany: (args: {
          where: { userId: string };
          orderBy: { createdAt: "desc" };
          take: number;
        }) => Promise<unknown[]>;
      };
    };
    const notifications = await notificationClient.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20
    });

    return NextResponse.json({ notifications });
  } catch (error) {
    return handleRouteError(error);
  }
}

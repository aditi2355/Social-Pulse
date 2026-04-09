import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
    const quotaClient = prisma as typeof prisma & {
      apiQuotaUsage: {
        findMany: (args: {
          where: { userId: string };
          orderBy: { updatedAt: "desc" };
        }) => Promise<unknown[]>;
      };
    };
    const usages = await quotaClient.apiQuotaUsage.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" }
    });

    return NextResponse.json({ usages });
  } catch (error) {
    return handleRouteError(error);
  }
}

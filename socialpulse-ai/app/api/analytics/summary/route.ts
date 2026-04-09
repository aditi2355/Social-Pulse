import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { getAnalyticsSummary } from "@/lib/services/analyticsService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    const summary = await getAnalyticsSummary(session.id, user?.niches ?? []);

    return NextResponse.json(summary);
  } catch (error) {
    return handleRouteError(error);
  }
}

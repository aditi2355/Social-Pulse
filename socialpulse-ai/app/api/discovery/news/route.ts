import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { getNewsByNiche } from "@/lib/services/newsService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    const niche = user?.niches[0] ?? "Tech";
    const result = await getNewsByNiche(niche);
    return NextResponse.json({ ...result, dataMode: result.dataMode ?? result.mode });
  } catch (error) {
    return handleRouteError(error);
  }
}

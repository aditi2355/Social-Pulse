import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { listIdeas } from "@/lib/services/ideasService";
import { ideaQuerySchema } from "@/lib/validators/ideas";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const query = ideaQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    const ideas = await listIdeas(user.id, query);
    return NextResponse.json({ ideas, dataMode: process.env.OPENAI_API_KEY ? "live" : "mock" });
  } catch (error) {
    return handleRouteError(error);
  }
}

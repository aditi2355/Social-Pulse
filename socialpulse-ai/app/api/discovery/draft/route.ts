import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { generateDraftFromSource } from "@/lib/services/discoveryService";
import { discoveryDraftSchema } from "@/lib/validators/chat";

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = discoveryDraftSchema.parse(await request.json());
    const draft = await generateDraftFromSource(body);
    return NextResponse.json(draft);
  } catch (error) {
    return handleRouteError(error);
  }
}

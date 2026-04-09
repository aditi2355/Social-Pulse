import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { generateIdeas } from "@/lib/services/ideasService";

export async function POST() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    const ideas = await generateIdeas(session.id, user?.niches ?? []);
    return NextResponse.json({ ideas, dataMode: process.env.OPENAI_API_KEY ? "live" : "mock" });
  } catch (error) {
    return handleRouteError(error);
  }
}

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
    const messages = await prisma.chatMessage.findMany({
      where: {
        userId: user.id
      },
      take: 50,
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json({ messages, dataMode: process.env.OPENAI_API_KEY ? "live" : "mock" });
  } catch (error) {
    return handleRouteError(error);
  }
}

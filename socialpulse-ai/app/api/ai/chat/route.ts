import { NextRequest } from "next/server";
import { chatRequestSchema } from "@/lib/validators/chat";
import { requireAuth } from "@/lib/server/auth";
import { handleRouteError } from "@/lib/server/errors";
import { prisma } from "@/lib/server/prisma";
import { getAnalyticsSummary } from "@/lib/services/analyticsService";
import { getOpenAI, OPENAI_MODEL } from "@/lib/server/openai";

export const dynamic = "force-dynamic";

function sseStream(text: string, onComplete?: () => Promise<void>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const chunks = text.split(" ");
  let index = 0;

  return new ReadableStream({
    async pull(controller) {
      if (index >= chunks.length) {
        controller.enqueue(encoder.encode("event: done\ndata: [DONE]\n\n"));
        controller.close();
        if (onComplete) {
          await onComplete();
        }
        return;
      }

      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: `${chunks[index]} ` })}\n\n`));
      index += 1;
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    const body = chatRequestSchema.parse(await request.json());
    const latestUserMessage = body.messages[body.messages.length - 1];

    await prisma.chatMessage.create({
      data: {
        userId: session.id,
        role: latestUserMessage.role,
        content: latestUserMessage.content
      }
    });

    const summary = await getAnalyticsSummary(session.id, user?.niches ?? []);
    const connectedPlatforms = Object.entries(summary.platformStatuses ?? {})
      .filter(([, status]) => status.connected)
      .map(([platform]) => platform);
    const systemPrompt = `You are SocialPulse AI. Be concise, specific, and data-aware. User niches: ${(user?.niches ?? []).join(", ")}. Connected platforms: ${connectedPlatforms.join(", ") || "none"}. Latest summary: ${JSON.stringify(summary.platforms)}. Recent content: ${JSON.stringify(summary.recentContent.slice(0, 5))}. Current date: ${new Date().toISOString()}.`;

    let assistantText =
      "Your short-form content is outperforming your long-form posts this week. Test more tactical hooks and publish closer to your audience's evening peak window.";

    if (process.env.OPENAI_API_KEY) {
      const openai = getOpenAI();
      const completion = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [{ role: "system", content: systemPrompt }, ...body.messages]
      });
      assistantText = completion.choices[0]?.message.content ?? assistantText;
    }

    const stream = sseStream(assistantText, async () => {
      await prisma.chatMessage.create({
        data: {
          userId: session.id,
          role: "assistant",
          content: assistantText
        }
      });
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive"
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

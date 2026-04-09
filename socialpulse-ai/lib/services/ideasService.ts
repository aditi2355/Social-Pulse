import ideasFixture from "@/lib/mocks/ideas.json";
import { getOpenAI, OPENAI_MODEL } from "@/lib/server/openai";
import { prisma } from "@/lib/server/prisma";
import { logger } from "@/lib/logger";
import type { ContentIdeaPayload, IdeaFormat, PlatformName } from "@/shared/types";

type IdeaFixture = {
  platform: string;
  format: string;
  title: string;
  hook?: string;
  description: string;
  niche: string;
  saved: boolean;
  used: boolean;
};

export async function listIdeas(userId: string, filters: Record<string, string | undefined>): Promise<ContentIdeaPayload[]> {
  const ideas = await prisma.idea.findMany({
    where: {
      userId,
      ...(filters.platform ? { platform: filters.platform } : {}),
      ...(filters.format ? { format: filters.format } : {}),
      ...(filters.saved ? { saved: filters.saved === "true" } : {}),
      ...(filters.used ? { used: filters.used === "true" } : {})
    },
    orderBy: { createdAt: "desc" }
  });

  return ideas.map((idea) => ({
    id: idea.id,
    platform: idea.platform as PlatformName,
    format: idea.format as IdeaFormat,
    title: idea.title,
    description: idea.description,
    hook: idea.hook,
    niche: idea.niche,
    saved: idea.saved,
    used: idea.used,
    createdAt: idea.createdAt.toISOString()
  }));
}

function mapFixtureIdeas(): ContentIdeaPayload[] {
  return (ideasFixture.ideas as IdeaFixture[]).map((idea) => ({
    platform: idea.platform.toLowerCase() as PlatformName,
    format: idea.format as IdeaFormat,
    title: idea.title,
    hook: idea.hook ?? null,
    description: idea.description,
    niche: idea.niche,
    saved: idea.saved,
    used: idea.used
  }));
}

export async function generateIdeas(userId: string, niches: string[]): Promise<ContentIdeaPayload[]> {
  let generatedIdeas: ContentIdeaPayload[] = mapFixtureIdeas();

  if (process.env.OPENAI_API_KEY) {
    try {
      const openai = getOpenAI();
      const completion = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "You are a social media content strategist. Return JSON only with an `ideas` array."
          },
          {
            role: "user",
            content: `The user creates content in these niches: ${niches.join(", ")}. Generate 8 fresh content ideas. For each idea return: platform (youtube | instagram | facebook | twitter), format (Short | Reel | Post | Thread | Video), title, hook, description (2 sentences), niche, saved, used. Set saved and used to false.`
          }
        ]
      });

      const parsed = JSON.parse(completion.choices[0]?.message.content ?? "{\"ideas\":[]}") as {
        ideas?: ContentIdeaPayload[];
      };
      if (parsed.ideas?.length) {
        generatedIdeas = parsed.ideas.map((idea) => ({
          platform: idea.platform.toLowerCase() as PlatformName,
          format: idea.format as IdeaFormat,
          title: idea.title,
          hook: idea.hook ?? null,
          description: idea.description,
          niche: idea.niche || niches[0] || "Tech",
          saved: false,
          used: false
        }));
      }
    } catch (error) {
      logger.error({ err: error, userId }, "Idea generation failed, falling back to fixture ideas");
    }
  }

  const created = await Promise.all(
    generatedIdeas.map((idea) =>
      prisma.idea.create({
        data: {
          userId,
          platform: idea.platform.toLowerCase(),
          format: idea.format,
          title: idea.title,
          description: idea.description,
          hook: idea.hook ?? null,
          niche: idea.niche || niches[0] || "Tech",
          saved: idea.saved,
          used: idea.used
        }
      })
    )
  );

  return created.map((idea) => ({
    id: idea.id,
    platform: idea.platform as PlatformName,
    format: idea.format as IdeaFormat,
    title: idea.title,
    description: idea.description,
    hook: idea.hook,
    niche: idea.niche,
    saved: idea.saved,
    used: idea.used,
    createdAt: idea.createdAt.toISOString()
  }));
}

import { getOpenAI, OPENAI_MODEL } from "@/lib/server/openai";
import { logger } from "@/lib/logger";
import { getNewsByNiche } from "@/lib/services/newsService";
import { getTrendingVideosByNiche } from "@/lib/services/youtubeService";
import type { DiscoveryDraftResponse } from "@/shared/types";

export async function getDiscoveryContent(niche: string) {
  const [trending, news] = await Promise.all([getTrendingVideosByNiche(niche), getNewsByNiche(niche)]);
  return { trending, news };
}

export async function generateDraftFromSource(input: {
  sourceType: "video" | "article";
  title: string;
  url: string;
  summary: string;
}): Promise<DiscoveryDraftResponse> {
  if (!process.env.OPENAI_API_KEY) {
    return {
      draft: `Hook: ${input.title}\n\n${input.summary}\n\nTakeaway: turn this insight into a concise creator-first post.`,
      suggestedPlatforms: input.sourceType === "video" ? ["Instagram", "YouTube"] : ["Twitter", "Facebook"],
      suggestedHashtags: input.sourceType === "video" ? ["#CreatorTips", "#VideoStrategy", "#Growth"] : ["#Trends", "#ContentIdeas", "#Marketing"]
    };
  }

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You turn trend inputs into concise social drafts. Return JSON only with draft, suggestedPlatforms, and suggestedHashtags."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ]
    });

    const parsed = JSON.parse(completion.choices[0]?.message.content ?? "{}") as Partial<DiscoveryDraftResponse>;
    return {
      draft: parsed.draft ?? `Hook: ${input.title}\n\n${input.summary}`,
      suggestedPlatforms: parsed.suggestedPlatforms?.length ? parsed.suggestedPlatforms : ["Instagram"],
      suggestedHashtags: parsed.suggestedHashtags?.length ? parsed.suggestedHashtags : ["#CreatorTips", "#ContentStrategy"]
    };
  } catch (error) {
    logger.error({ err: error, input }, "Draft generation failed, falling back to local template");
    return {
      draft: `Hook: ${input.title}\n\n${input.summary}\n\nShare one strong takeaway and end with a question for your audience.`,
      suggestedPlatforms: input.sourceType === "video" ? ["Instagram", "YouTube"] : ["Twitter", "Facebook"],
      suggestedHashtags: ["#CreatorTips", "#ContentIdeas", "#SocialMedia"]
    };
  }
}

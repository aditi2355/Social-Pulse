import newsFixture from "@/lib/mocks/news.json";
import { redis } from "@/lib/server/redis";
import { logger } from "@/lib/logger";
import type { DiscoveryNewsResponse } from "@/shared/types";

export async function getNewsByNiche(niche: string): Promise<DiscoveryNewsResponse> {
  const cacheKey = `news:${niche}`;
  const cached = redis ? await redis.get<DiscoveryNewsResponse>(cacheKey) : null;
  if (cached) {
    return cached;
  }

  if (!process.env.NEWS_API_KEY) {
    const fallback = newsFixture as DiscoveryNewsResponse;
    if (redis) {
      await redis.set(cacheKey, fallback, { ex: 60 * 60 });
    }
    return fallback;
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(niche)}&sortBy=publishedAt&pageSize=6`,
      {
        headers: {
          "X-Api-Key": process.env.NEWS_API_KEY
        },
        next: { revalidate: 3600 }
      }
    );

    if (!response.ok) {
      throw new Error("NEWS_FETCH_FAILED");
    }

    const payload = (await response.json()) as {
      articles?: Array<{
        title: string;
        source?: { name?: string };
        description?: string;
        url: string;
        publishedAt: string;
        urlToImage?: string;
      }>;
    };

    const normalized: DiscoveryNewsResponse = {
      mode: "live",
      dataMode: "live",
      articles:
        payload.articles?.map((article) => ({
          title: article.title,
          source: article.source?.name ?? "Unknown Source",
          summary: article.description ?? "No summary available.",
          url: article.url,
          publishedAt: article.publishedAt,
          imageUrl: article.urlToImage ?? newsFixture.articles[0].imageUrl
        })) ?? []
    };

    if (redis) {
      await redis.set(cacheKey, normalized, { ex: 60 * 60 });
    }

    return normalized;
  } catch (error) {
    logger.error({ err: error, niche }, "News lookup failed, falling back to fixture data");
    const fallback = newsFixture as DiscoveryNewsResponse;
    if (redis) {
      await redis.set(cacheKey, fallback, { ex: 60 * 60 });
    }
    return fallback;
  }
}

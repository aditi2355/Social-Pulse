import trendingFixture from "@/lib/mocks/trending.json";
import { decrypt } from "@/lib/server/encryption";
import { prisma } from "@/lib/server/prisma";
import { redis } from "@/lib/server/redis";
import { logger } from "@/lib/logger";
import { handlePlatformAuthFailure } from "@/lib/services/platformUtils";
import type { DiscoveryVideosResponse } from "@/shared/types";

export async function getTrendingVideosByNiche(niche: string): Promise<DiscoveryVideosResponse> {
  const cacheKey = `trending:${niche}`;
  const cached = redis ? await redis.get<DiscoveryVideosResponse>(cacheKey) : null;
  if (cached) {
    return cached;
  }

  if (!process.env.YOUTUBE_API_KEY) {
    const fallback = trendingFixture as DiscoveryVideosResponse;
    if (redis) {
      await redis.set(cacheKey, fallback, { ex: 60 * 60 });
    }
    return fallback;
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&maxResults=6&regionCode=US&key=${process.env.YOUTUBE_API_KEY}`,
      {
        next: { revalidate: 3600 }
      }
    );

    if (!response.ok) {
      throw new Error("YOUTUBE_FETCH_FAILED");
    }

    const payload = (await response.json()) as {
      items?: Array<{
        id: string;
        snippet: {
          title: string;
          channelTitle: string;
          publishedAt: string;
          thumbnails?: { high?: { url?: string } };
        };
        statistics: {
          viewCount?: string;
        };
      }>;
    };

    const normalized: DiscoveryVideosResponse = {
      mode: "live",
      dataMode: "live",
      videos:
        payload.items?.map((item) => ({
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          views: Number(item.statistics.viewCount ?? 0),
          thumbnail: item.snippet.thumbnails?.high?.url ?? trendingFixture.videos[0].thumbnail,
          url: `https://youtube.com/watch?v=${item.id}`,
          publishedAt: item.snippet.publishedAt
        })) ?? []
    };

    if (redis) {
      await redis.set(cacheKey, normalized, { ex: 60 * 60 });
    }

    return normalized;
  } catch (error) {
    logger.error({ err: error, niche }, "Trending video lookup failed, falling back to fixture data");
    const fallback = trendingFixture as DiscoveryVideosResponse;
    if (redis) {
      await redis.set(cacheKey, fallback, { ex: 60 * 60 });
    }
    return fallback;
  }
}

export async function getYoutubeAnalyticsForUser(userId: string) {
  const linked = await prisma.linkedPlatform.findUnique({
    where: {
      userId_platform: {
        userId,
        platform: "youtube"
      }
    }
  });

  if (!linked || linked.status !== "active") {
    return {
      platformStatus: "reauth_required" as const
    };
  }

  try {
    const accessToken = decrypt(linked.accessToken);
    const response = await fetch("https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true", {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      const authFailure = await handlePlatformAuthFailure({
        userId,
        platform: "youtube",
        responseStatus: response.status
      });
      if (authFailure) {
        return authFailure;
      }
      throw new Error("YOUTUBE_ANALYTICS_FAILED");
    }

    return {
      platformStatus: "active" as const
    };
  } catch (error) {
    logger.error({ err: error, userId }, "YouTube analytics refresh failed");
    return {
      platformStatus: "reauth_required" as const
    };
  }
}

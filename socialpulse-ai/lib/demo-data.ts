import analyticsMock from "@/lib/mocks/analytics.json";
import ideasMock from "@/lib/mocks/ideas.json";
import trendingMock from "@/lib/mocks/trending.json";
import newsMock from "@/lib/mocks/news.json";
import type {
  AnalyticsSummary,
  ConnectedPlatform,
  ContentIdeaPayload,
  DiscoveryArticle,
  DiscoveryNewsResponse,
  DiscoveryVideo,
  DiscoveryVideosResponse,
  PlatformMetric,
  PlatformName,
  RecentContentItem
} from "@/shared/types";

function toPlatformMetric(metric: {
  followers: number;
  views: number;
  engagement: number;
  engagementRate: number;
  impressions: number;
  postCount: number;
  trend: number[];
  delta: number;
}): PlatformMetric {
  return {
    ...metric,
    mode: "mock"
  };
}

function toPlatformName(value: string): PlatformName {
  if (value === "youtube" || value === "instagram" || value === "facebook" || value === "twitter") {
    return value;
  }

  return "youtube";
}

function toRecentContentItem(item: {
  platform: string;
  title: string;
  thumbnail: string;
  views: number;
  likes: number;
  publishedAt: string;
}): RecentContentItem {
  return {
    ...item,
    platform: toPlatformName(item.platform)
  };
}

function toIdea(item: {
  platform: string;
  format: string;
  title: string;
  hook?: string;
  description: string;
  niche: string;
  saved: boolean;
  used: boolean;
}): ContentIdeaPayload {
  return {
    id: `${item.platform}-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    platform: toPlatformName(item.platform),
    format:
      item.format === "Short" || item.format === "Reel" || item.format === "Post" || item.format === "Thread" || item.format === "Video"
        ? item.format
        : "Post",
    title: item.title,
    hook: item.hook ?? null,
    description: item.description,
    niche: item.niche,
    saved: item.saved,
    used: item.used,
    createdAt: new Date().toISOString()
  };
}

function toVideo(item: {
  title: string;
  channel: string;
  views: number;
  thumbnail: string;
  url: string;
  publishedAt: string;
}): DiscoveryVideo {
  return item;
}

function toArticle(item: {
  title: string;
  source: string;
  summary: string;
  url: string;
  publishedAt: string;
  imageUrl: string;
}): DiscoveryArticle {
  return item;
}

export const demoSummary: AnalyticsSummary = {
  mode: "mock",
  dataMode: "mock",
  platforms: {
    youtube: toPlatformMetric(analyticsMock.platforms.youtube),
    instagram: toPlatformMetric(analyticsMock.platforms.instagram),
    facebook: toPlatformMetric(analyticsMock.platforms.facebook),
    twitter: toPlatformMetric(analyticsMock.platforms.twitter)
  },
  recentContent: analyticsMock.recentContent.map(toRecentContentItem),
  aiTips: analyticsMock.aiTips,
  platformStatuses: {
    youtube: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
    instagram: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
    facebook: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false },
    twitter: { connected: false, status: "disconnected", tokenStatus: "active", reauthRequired: false }
  },
  lastSyncedAt: new Date().toISOString(),
  lastSyncStatus: "success"
};

export const demoIdeas: ContentIdeaPayload[] = ideasMock.ideas.map(toIdea);

export const demoTrending: DiscoveryVideosResponse = {
  mode: "mock",
  dataMode: "mock",
  videos: trendingMock.videos.map(toVideo)
};

export const demoNews: DiscoveryNewsResponse = {
  mode: "mock",
  dataMode: "mock",
  articles: newsMock.articles.map(toArticle)
};

export const demoConnectedPlatforms: ConnectedPlatform[] = [
  { platform: "youtube", connected: false, status: "disconnected", tokenStatus: "active", disconnectedAt: null },
  { platform: "instagram", connected: false, status: "disconnected", tokenStatus: "active", disconnectedAt: null },
  { platform: "facebook", connected: false, status: "disconnected", tokenStatus: "active", disconnectedAt: null },
  { platform: "twitter", connected: false, status: "disconnected", tokenStatus: "active", disconnectedAt: null }
];

export const demoQuotaUsage = [
  { id: "quota-twitter-read", platform: "twitter_read", callCount: 182000, limit: 500000 },
  { id: "quota-twitter-write", platform: "twitter_write", callCount: 940, limit: 1500 },
  { id: "quota-youtube", platform: "youtube", callCount: 4200, limit: 10000 }
] as const;

export const demoChatSeedMessages = [
  {
    role: "assistant",
    content: "Welcome to the SocialPulse AI demo. Ask about content strategy, growth patterns, or what to post next and I’ll answer using the preview analytics."
  }
] as const;

export const demoPromptReplies: Record<string, string> = {
  "Analyze my last week":
    "Your strongest signal is YouTube momentum: follower growth is healthy and view velocity is highest on outcome-driven education. Instagram is also outperforming on saves, which suggests packaging tactical ideas into repeatable series would work well.",
  "Suggest 5 reel ideas":
    "Try these: 1. Three hook formulas that boost retention. 2. A before-and-after creator workflow. 3. One analytics mistake that hurts reach. 4. A short myth-busting format in your niche. 5. A rapid carousel-to-reel repurposing breakdown.",
  "Why are my views dropping?":
    "The usual pattern is slower hooks, weaker topic specificity, or publishing topics your audience has already seen from you. In this demo snapshot, the best-performing content promises one practical outcome very quickly.",
  "Best time to post":
    "Based on the preview data, early evening performs best for short-form and mid-morning works well for longer educational uploads. I’d test 6-8 PM for reels and 10-11 AM for YouTube uploads."
};

export const demoSettingsSummary = {
  username: "PreviewCreator",
  email: "preview@socialpulse.ai",
  niches: ["Tech", "Gaming"],
  instagramGateVisible: true
} as const;

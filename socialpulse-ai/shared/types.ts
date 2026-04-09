export type PlatformName = "youtube" | "instagram" | "facebook" | "twitter";
export type IdeaFormat = "Short" | "Reel" | "Post" | "Thread" | "Video";
export type ResponseMode = "mock" | "live";
export type PlatformConnectionStatus = "active" | "disconnected";
export type PlatformTokenStatus = "active" | "expired" | "revoked";
export type SyncStatus = "success" | "failed" | "never";
export type NotificationType =
  | "trend_alert"
  | "performance_milestone"
  | "quota_warning"
  | "sync_failed"
  | "reauth_required";

export type PlatformMetric = {
  followers: number;
  views: number;
  engagement: number;
  engagementRate: number;
  impressions: number;
  postCount: number;
  trend: number[];
  delta: number;
  mode: ResponseMode;
};

export type RecentContentItem = {
  platform: PlatformName;
  title: string;
  thumbnail: string;
  views: number;
  likes: number;
  publishedAt: string;
};

export type AnalyticsSummary = {
  mode: ResponseMode;
  dataMode?: ResponseMode;
  platforms: Record<PlatformName, PlatformMetric>;
  recentContent: RecentContentItem[];
  aiTips: string[];
  platformStatuses?: Record<
    PlatformName,
    {
      connected: boolean;
      status: PlatformConnectionStatus;
      tokenStatus: PlatformTokenStatus;
      reauthRequired: boolean;
    }
  >;
  lastSyncedAt?: string | null;
  lastSyncStatus?: SyncStatus;
};

export type ConnectedPlatform = {
  platform: PlatformName;
  connected: boolean;
  status?: PlatformConnectionStatus;
  tokenStatus?: PlatformTokenStatus;
  disconnectedAt?: string | null;
};

export type ContentIdeaPayload = {
  id?: string;
  platform: PlatformName;
  format: IdeaFormat;
  title: string;
  description: string;
  hook?: string | null;
  niche: string;
  saved: boolean;
  used: boolean;
  createdAt?: string;
};

export type DiscoveryVideo = {
  title: string;
  channel: string;
  views: number;
  thumbnail: string;
  url: string;
  publishedAt: string;
};

export type DiscoveryArticle = {
  title: string;
  source: string;
  summary: string;
  url: string;
  publishedAt: string;
  imageUrl: string;
};

export type DiscoveryVideosResponse = {
  mode: ResponseMode;
  dataMode: ResponseMode;
  videos: DiscoveryVideo[];
};

export type DiscoveryNewsResponse = {
  mode: ResponseMode;
  dataMode: ResponseMode;
  articles: DiscoveryArticle[];
};

export type DiscoveryDraftResponse = {
  draft: string;
  suggestedPlatforms: string[];
  suggestedHashtags: string[];
};

export type IdeasResponse = {
  ideas: ContentIdeaPayload[];
  dataMode: ResponseMode;
};

export type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type HealthResponse = {
  status: "ok" | "degraded";
  timestamp: string;
  services: {
    database: "ok" | "error";
    redis: "ok" | "error";
    lastCronRun: string | null;
    lastCronStatus: SyncStatus;
  };
};

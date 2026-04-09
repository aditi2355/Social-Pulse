"use client";

import { useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DraftModal } from "@/components/discovery/DraftModal";
import { NewsCard } from "@/components/discovery/NewsCard";
import { TrendingVideoCard } from "@/components/discovery/TrendingVideoCard";
import { Badge } from "@/components/ui/Badge";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { demoNews, demoTrending } from "@/lib/demo-data";

export default function DemoDiscoveryPage() {
  const [draft, setDraft] = useState("");
  const [suggestedPlatforms, setSuggestedPlatforms] = useState<string[]>([]);
  const [suggestedHashtags, setSuggestedHashtags] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  function openDraft(sourceType: "video" | "article", title: string, summary: string) {
    const platforms = sourceType === "video" ? ["YouTube", "Instagram Reels", "X Thread"] : ["X Post", "Instagram Carousel"];
    const hashtags = sourceType === "video" ? ["#CreatorGrowth", "#ContentStrategy", "#YouTubeTips"] : ["#IndustryTrends", "#MarketingIdeas", "#SocialPulseAI"];
    const body =
      sourceType === "video"
        ? `Hook: ${title}\n\nBreak down why this format is getting attention right now, then adapt the underlying structure for your niche. End with one tactical takeaway viewers can apply this week.\n\nReference insight: ${summary}`
        : `Post idea: ${title}\n\nTurn the headline into a simple creator-friendly takeaway, then add one contrarian angle and one action step your audience can try immediately.\n\nReference insight: ${summary}`;

    setDraft(body);
    setSuggestedPlatforms(platforms);
    setSuggestedHashtags(hashtags);
    setOpen(true);
  }

  return (
    <DemoShell title="Discovery Demo">
      <div className="space-y-6">
        <DemoModeBanner storageKey="public-demo-banner-discovery" />
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold">Trending Videos</h2>
              <Badge className="bg-amber-100 text-amber-700">Demo Data</Badge>
            </div>
            {demoTrending.videos.map((video) => (
              <TrendingVideoCard
                key={video.url}
                item={video}
                onCreate={() => openDraft("video", video.title, `${video.channel} with ${video.views} views`)}
              />
            ))}
          </section>
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold">Latest News</h2>
              <Badge className="bg-amber-100 text-amber-700">Demo Data</Badge>
            </div>
            {demoNews.articles.map((article) => (
              <NewsCard key={article.url} item={article} onCreate={() => openDraft("article", article.title, article.summary)} />
            ))}
          </section>
        </div>
        <DraftModal
          open={open}
          onClose={() => setOpen(false)}
          draft={draft}
          suggestedPlatforms={suggestedPlatforms}
          suggestedHashtags={suggestedHashtags}
        />
      </div>
    </DemoShell>
  );
}

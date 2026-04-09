"use client";

import { useMemo, useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { IdeaFilters } from "@/components/ideas/IdeaFilters";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import type { ContentIdeaPayload } from "@/shared/types";
import { demoIdeas } from "@/lib/demo-data";

function DemoIdeaCard({
  idea,
  onToggleSaved,
  onToggleUsed
}: {
  idea: ContentIdeaPayload;
  onToggleSaved: () => void;
  onToggleUsed: () => void;
}) {
  return (
    <Card className="flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{idea.platform}</span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700">Demo</span>
            <button className={idea.saved ? "text-rose-500" : "text-slate-400"} onClick={onToggleSaved} type="button">
              {idea.saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-brand">{idea.format}</p>
        <h3 className="mt-2 text-lg font-bold">{idea.title}</h3>
        {idea.hook ? <p className="mt-3 rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-sky-900">Hook: {idea.hook}</p> : null}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{idea.description}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{idea.niche}</p>
      </div>
      <Button className="mt-6" onClick={onToggleUsed}>
        {idea.used ? "Marked Used" : "Use This Idea"}
      </Button>
    </Card>
  );
}

export default function DemoIdeasPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [ideas, setIdeas] = useState<ContentIdeaPayload[]>(demoIdeas);

  const filteredIdeas = useMemo(() => {
    if (activeFilter === "All") {
      return ideas;
    }

    const normalized = activeFilter.slice(0, -1);
    return ideas.filter((idea) => idea.format.toLowerCase() === normalized.toLowerCase());
  }, [activeFilter, ideas]);

  function addMoreIdeas() {
    setIdeas((current) => [
      ...current,
      {
        id: `extra-${current.length}`,
        platform: "youtube",
        format: "Video",
        title: `Demo idea batch ${current.length + 1}`,
        description: "A fresh mock idea generated for the public demo so you can see the grid update in real time.",
        hook: "Start with one outcome your audience wants immediately.",
        niche: "Tech",
        saved: false,
        used: false,
        createdAt: new Date().toISOString()
      }
    ]);
  }

  return (
    <DemoShell title="Ideas Demo">
      <div className="space-y-6">
        <DemoModeBanner storageKey="public-demo-banner-ideas" />
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <IdeaFilters activeFilter={activeFilter} onChange={setActiveFilter} />
          <Button onClick={addMoreIdeas}>Generate Demo Ideas</Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredIdeas.map((idea) => (
            <DemoIdeaCard
              key={idea.id}
              idea={idea}
              onToggleSaved={() =>
                setIdeas((current) => current.map((item) => (item.id === idea.id ? { ...item, saved: !item.saved } : item)))
              }
              onToggleUsed={() =>
                setIdeas((current) => current.map((item) => (item.id === idea.id ? { ...item, used: !item.used } : item)))
              }
            />
          ))}
        </div>
      </div>
    </DemoShell>
  );
}

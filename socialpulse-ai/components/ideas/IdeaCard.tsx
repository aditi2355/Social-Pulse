"use client";

import { Heart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { apiClient } from "@/lib/client/apiClient";
import type { ContentIdeaPayload } from "@/shared/types";

export function IdeaCard({ idea, isMock }: { idea: ContentIdeaPayload; isMock?: boolean }) {
  const queryClient = useQueryClient();
  const patchMutation = useMutation({
    mutationFn: (payload: { saved?: boolean; used?: boolean }) =>
      apiClient<{ idea: ContentIdeaPayload }>(`/api/content/ideas/${idea.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ideas"] })
  });

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{idea.platform}</span>
          <div className="flex items-center gap-2">
            {isMock ? <span className="rounded-full bg-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700">Demo</span> : null}
            <button
              className={idea.saved ? "text-rose-500" : "text-slate-400"}
              onClick={() => patchMutation.mutate({ saved: !idea.saved })}
              type="button"
            >
              <Heart size={18} fill={idea.saved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-brand">{idea.format}</p>
        <h3 className="mt-2 text-lg font-bold">{idea.title}</h3>
        {idea.hook ? <p className="mt-3 rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-sky-900">Hook: {idea.hook}</p> : null}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{idea.description}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{idea.niche}</p>
      </div>
      <Button className="mt-6" onClick={() => patchMutation.mutate({ used: !idea.used })}>
        {idea.used ? "Used" : "Use This Idea"}
      </Button>
    </Card>
  );
}

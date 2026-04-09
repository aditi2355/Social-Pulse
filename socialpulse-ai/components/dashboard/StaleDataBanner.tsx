"use client";

import { Button } from "@/components/ui/Button";

export function StaleDataBanner({
  failed,
  onRefresh,
  refreshing
}: {
  failed?: boolean;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p>
        {failed
          ? "Last sync failed. We'll retry automatically, or you can refresh manually."
          : "Your data hasn't been refreshed in a while."}
      </p>
      <Button className="mt-3" disabled={refreshing} onClick={onRefresh}>
        {refreshing ? "Refreshing..." : "Refresh Now"}
      </Button>
    </div>
  );
}

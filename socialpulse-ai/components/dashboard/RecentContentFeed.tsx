import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { RecentContentItem } from "@/shared/types";

export function RecentContentFeed({ items }: { items: RecentContentItem[] }) {
  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Recent Content</h2>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={`${item.platform}-${item.title}`} className="flex items-center gap-4">
            <img src={item.thumbnail} alt={item.title} className="h-16 w-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.title}</p>
              <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                <Badge className="bg-slate-100 text-slate-700">{item.platform}</Badge>
                <span>{Intl.NumberFormat().format(item.views)} views</span>
                <span>{Intl.NumberFormat().format(item.likes)} likes</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DiscoveryVideo } from "@/shared/types";

export function TrendingVideoCard({
  item,
  onCreate
}: {
  item: DiscoveryVideo;
  onCreate: () => void;
}) {
  return (
    <Card>
      <img src={item.thumbnail} alt={item.title} className="h-40 w-full rounded-lg object-cover" />
      <h3 className="mt-4 font-bold">{item.title}</h3>
      <p className="mt-1 text-sm text-slate-500">{item.channel}</p>
      <div className="mt-2 text-sm text-slate-500">{Intl.NumberFormat().format(item.views)} views</div>
      <Button className="mt-4" onClick={onCreate}>
        Create Content
      </Button>
    </Card>
  );
}

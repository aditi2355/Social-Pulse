import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DiscoveryArticle } from "@/shared/types";

export function NewsCard({
  item,
  onCreate
}: {
  item: DiscoveryArticle;
  onCreate: () => void;
}) {
  return (
    <Card>
      <img src={item.imageUrl} alt={item.title} className="h-40 w-full rounded-lg object-cover" />
      <h3 className="mt-4 font-bold">{item.title}</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.summary}</p>
      <Button className="mt-4" onClick={onCreate}>
        Create Content
      </Button>
    </Card>
  );
}

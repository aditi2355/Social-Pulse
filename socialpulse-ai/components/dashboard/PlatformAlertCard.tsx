import Link from "next/link";
import { Card } from "@/components/ui/Card";

export function PlatformAlertCard({ platform }: { platform: string }) {
  return (
    <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
      <p className="font-semibold capitalize">{platform} needs to be reconnected.</p>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">Your data may be outdated.</p>
      <Link href="/settings" className="mt-3 inline-block text-sm font-semibold text-brand">
        Reconnect
      </Link>
    </Card>
  );
}

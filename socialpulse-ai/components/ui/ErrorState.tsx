import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="border-amber-200 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/20">
      <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-200">Something went wrong</h3>
      <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">{message}</p>
      <Button className="mt-4" onClick={onRetry}>
        Retry
      </Button>
    </Card>
  );
}

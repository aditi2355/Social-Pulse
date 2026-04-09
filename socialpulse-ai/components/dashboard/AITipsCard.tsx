import { Lightbulb } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function AITipsCard({ tips }: { tips: string[] }) {
  return (
    <Card className="bg-gradient-to-br from-brand to-indigo-600 text-white">
      <div className="flex items-center gap-3">
        <Lightbulb />
        <h2 className="text-lg font-semibold">AI Tips</h2>
      </div>
      <ul className="mt-4 space-y-3 text-sm">
        {tips.map((tip) => (
          <li key={tip}>• {tip}</li>
        ))}
      </ul>
    </Card>
  );
}

"use client";

const prompts = [
  "Analyze my last week",
  "Suggest 5 reel ideas for my niche",
  "Why might my engagement be dropping?",
  "What is the best time to post for my audience?"
];

export function SuggestedPrompts({ onPick }: { onPick: (value: string) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-3">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-card dark:bg-slatecard dark:text-slate-100"
          onClick={() => onPick(prompt)}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

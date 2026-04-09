"use client";

const filters = ["All", "Shorts", "Reels", "Posts", "Threads", "Videos"] as const;

type IdeaFiltersProps = {
  activeFilter: string;
  onChange: (value: string) => void;
};

export function IdeaFilters({ activeFilter, onChange }: IdeaFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {filters.map((filter) => (
        <button
          key={filter}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeFilter === filter ? "bg-brand text-white" : "bg-white text-slate-600 shadow-card dark:bg-slatecard dark:text-slate-200"
          }`}
          onClick={() => onChange(filter)}
          type="button"
        >
          {filter}
        </button>
      ))}
    </div>
  );
}

import { NotificationCenter } from "@/components/layout/NotificationCenter";
import { useAuthStore } from "@/store/authStore";

export function TopBar({ title }: { title: string }) {
  const user = useAuthStore((state) => state.user);
  return (
    <header className="mb-6 flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Creator intelligence platform</p>
        <h1 className="text-3xl font-bold text-ink dark:text-white">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <NotificationCenter />
        <div className="rounded-full bg-white px-4 py-2 text-sm shadow-card dark:bg-slatecard">{user?.username ?? "Demo User"}</div>
      </div>
    </header>
  );
}

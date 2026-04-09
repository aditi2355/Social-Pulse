"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, AlertTriangle, RefreshCw, Sparkles, TrendingUp } from "lucide-react";
import { apiClient } from "@/lib/client/apiClient";
import type { NotificationItem } from "@/shared/types";

const iconMap = {
  trend_alert: TrendingUp,
  performance_milestone: Sparkles,
  quota_warning: AlertTriangle,
  sync_failed: RefreshCw,
  reauth_required: AlertTriangle
} as const;

function relativeTime(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${Math.floor(hours / 24)}d ago`;
}

export function NotificationCenter() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiClient<{ notifications: NotificationItem[] }>("/api/notifications")
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notificationsQuery.data?.notifications.filter((item) => !item.read).length ?? 0;

  async function markAllAsRead(): Promise<void> {
    await apiClient("/api/notifications/read-all", { method: "PATCH" });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  async function markOneAsRead(id: string): Promise<void> {
    await apiClient(`/api/notifications/${id}/read`, { method: "PATCH" });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        className="relative rounded-full bg-white p-3 shadow-card dark:bg-slatecard"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <Bell size={18} />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-14 z-50 w-96 rounded-xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-700 dark:bg-slatecard">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <button className="text-sm font-semibold text-brand" onClick={() => void markAllAsRead()} type="button">
              Mark all as read
            </button>
          </div>
          <div className="space-y-3">
            {notificationsQuery.data?.notifications.slice(0, 10).length ? (
              notificationsQuery.data.notifications.slice(0, 10).map((notification) => {
                const Icon = iconMap[notification.type];
                return (
                  <button
                    key={notification.id}
                    className={`w-full rounded-lg border p-3 text-left ${notification.read ? "border-slate-100" : "border-brand/30 bg-sky-50 dark:bg-sky-950/20"}`}
                    onClick={() => void markOneAsRead(notification.id)}
                    type="button"
                  >
                    <div className="flex items-start gap-3">
                      <Icon size={16} className="mt-1 text-brand" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{notification.title}</p>
                          <span className="text-xs text-slate-500">{relativeTime(notification.createdAt)}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{notification.message}</p>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500 dark:bg-slate-900/40">
                You&apos;re all caught up.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

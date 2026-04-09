"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Compass, Lightbulb, MessageSquareText, Settings } from "lucide-react";
import { clsx } from "clsx";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/discovery", label: "Discovery", icon: Compass },
  { href: "/chat", label: "AI Chat", icon: MessageSquareText },
  { href: "/settings", label: "Settings", icon: Settings }
] as const satisfies ReadonlyArray<{ href: Route; label: string; icon: typeof BarChart3 }>;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-ink px-4 py-6 text-white md:flex">
      <div className="px-3 text-2xl font-bold">SocialPulse AI</div>
      <nav className="mt-8 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-lg border-l-4 px-3 py-3 transition",
                active ? "border-brand bg-blue-900/30 text-sky-200" : "border-transparent text-slate-200"
              )}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

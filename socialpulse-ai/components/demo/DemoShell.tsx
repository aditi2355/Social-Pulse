"use client";

import { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Compass, Lightbulb, Lock, MessageSquareText, Settings } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

const navItems = [
  { href: "/demo", label: "Dashboard", icon: BarChart3 },
  { href: "/demo/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/demo/discovery", label: "Discovery", icon: Compass },
  { href: "/demo/chat", label: "AI Chat", icon: MessageSquareText },
  { href: "/demo/settings", label: "Settings", icon: Settings }
] as const satisfies ReadonlyArray<{ href: Route; label: string; icon: typeof BarChart3 }>;

export function DemoShell({ title, children }: { title: string; children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-canvas md:flex dark:bg-slatebg">
      <aside className="hidden w-60 shrink-0 flex-col bg-ink px-4 py-6 text-white md:flex">
        <div className="px-3">
          <p className="text-2xl font-bold">SocialPulse AI</p>
          <p className="mt-2 text-sm text-slate-300">Public interactive demo</p>
        </div>
        <nav className="mt-8 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg border-l-4 px-3 py-3 transition ${
                  active ? "border-brand bg-blue-900/30 text-sky-200" : "border-transparent text-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
                {!active ? <Lock size={14} /> : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 rounded-xl bg-white/10 p-4 text-sm text-slate-100 ring-1 ring-white/10">
          Explore the full product flow with demo data, then create an account to unlock the protected app and real integrations.
        </div>
      </aside>

      <main className="flex-1 p-4 pb-24 md:p-8">
        <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Creator intelligence platform</p>
            <h1 className="text-3xl font-bold text-ink dark:text-white">{title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="bg-amber-100 text-amber-900">Public Demo</Badge>
            <Link
              href="/auth/register"
              className="inline-flex rounded-lg bg-brand px-4 py-2 font-semibold text-white transition duration-150 hover:bg-sky-600 active:scale-[0.98]"
            >
              Create Account
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex rounded-lg bg-white px-4 py-2 font-semibold text-ink ring-1 ring-slate-200 transition duration-150 hover:bg-slate-100 active:scale-[0.98] dark:bg-slatecard dark:text-white dark:ring-slate-700 dark:hover:bg-slate-800"
            >
              Sign In
            </Link>
          </div>
        </header>

        <nav className="mb-6 grid grid-cols-5 gap-2 rounded-xl border border-slate-200 bg-white p-2 md:hidden dark:border-slate-700 dark:bg-slatecard">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-2 py-3 text-center text-xs font-semibold ${
                pathname === item.href ? "bg-brand text-white" : "text-slate-500 dark:text-slate-300"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {children}
      </main>
    </div>
  );
}

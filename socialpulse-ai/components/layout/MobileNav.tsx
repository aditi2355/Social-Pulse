"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/ideas", label: "Ideas" },
  { href: "/discovery", label: "Discovery" },
  { href: "/chat", label: "Chat" },
  { href: "/settings", label: "Settings" }
] as const satisfies ReadonlyArray<{ href: Route; label: string }>;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white md:hidden dark:border-slate-700 dark:bg-slatecard">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`px-2 py-3 text-center text-xs font-semibold ${pathname.startsWith(item.href) ? "text-brand" : "text-slate-500"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

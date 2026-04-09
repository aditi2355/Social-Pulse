"use client";

import { ReactNode } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileNav } from "@/components/layout/MobileNav";

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AuthGate>
      <div className="min-h-screen md:flex">
        <Sidebar />
        <main className="flex-1 p-4 pb-24 md:p-8">
          <TopBar title={title} />
          {children}
        </main>
        <MobileNav />
      </div>
    </AuthGate>
  );
}

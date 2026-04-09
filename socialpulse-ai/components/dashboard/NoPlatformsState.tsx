"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function NoPlatformsState() {
  const platforms = [
    { label: "YouTube", href: "/api/platforms/connect/youtube", className: "bg-red-500 hover:bg-red-600" },
    { label: "Instagram", href: "/api/platforms/connect/instagram", className: "bg-gradient-to-r from-pink-500 to-orange-400 hover:opacity-90" },
    { label: "Facebook", href: "/api/platforms/connect/facebook", className: "bg-blue-600 hover:bg-blue-700" },
    { label: "X", href: "/api/platforms/connect/twitter", className: "bg-black hover:bg-slate-800" }
  ];

  return (
    <Card className="w-full">
      <div className="mb-6 flex justify-center">
        <svg width="220" height="120" viewBox="0 0 220 120" fill="none">
          <rect x="20" y="20" width="180" height="80" rx="14" stroke="#94A3B8" strokeDasharray="6 6" />
          <rect x="36" y="36" width="48" height="20" rx="8" fill="#E2E8F0" />
          <rect x="94" y="36" width="48" height="20" rx="8" fill="#E2E8F0" />
          <rect x="152" y="36" width="32" height="20" rx="8" fill="#E2E8F0" />
          <rect x="36" y="66" width="148" height="18" rx="8" fill="#E2E8F0" />
        </svg>
      </div>
      <h2 className="text-center text-2xl font-bold">Connect your first account to get started</h2>
      <p className="mx-auto mt-2 max-w-2xl text-center text-slate-500">
        SocialPulse AI pulls your real analytics once you connect YouTube, Instagram, Facebook, or X.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {platforms.map((platform) => (
          <a key={platform.label} href={platform.href}>
            <Button className={platform.className}>{platform.label}</Button>
          </a>
        ))}
      </div>
      <div className="mt-4 text-center">
        <button
          className="text-sm font-semibold text-brand"
          onClick={() => {
            sessionStorage.setItem("useDemoData", "true");
            sessionStorage.removeItem("demo-banner-dismissed");
            window.location.reload();
          }}
        >
          Explore with demo data -&gt;
        </button>
      </div>
    </Card>
  );
}

"use client";

import { Info, X } from "lucide-react";
import { useEffect, useState } from "react";

export function DemoModeBanner({ storageKey = "demo-banner-dismissed" }: { storageKey?: string }) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const hidden = sessionStorage.getItem(storageKey) === "true";
    setDismissed(hidden);
  }, [storageKey]);

  if (dismissed) {
    return null;
  }

  return (
    <div className="mb-6 flex items-start justify-between rounded-xl bg-[#F5A623] px-4 py-3 text-sm text-slate-950 shadow-card">
      <div className="flex items-start gap-3">
        <Info size={18} className="mt-0.5" />
        <p>You&apos;re viewing demo data. Connect your accounts in Settings to see real analytics.</p>
      </div>
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(storageKey, "true");
          setDismissed(true);
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

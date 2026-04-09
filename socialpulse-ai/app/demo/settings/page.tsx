"use client";

import { useMemo, useState } from "react";
import { nicheList } from "@/shared/schemas";
import { DemoShell } from "@/components/demo/DemoShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { demoConnectedPlatforms, demoQuotaUsage, demoSettingsSummary } from "@/lib/demo-data";

export default function DemoSettingsPage() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [username, setUsername] = useState<string>(demoSettingsSummary.username);
  const [niches, setNiches] = useState<string[]>([...demoSettingsSummary.niches]);
  const [showInstagramGate, setShowInstagramGate] = useState<boolean>(demoSettingsSummary.instagramGateVisible);
  const [dangerPlatform, setDangerPlatform] = useState<string | null>(null);
  const [deletedPlatforms, setDeletedPlatforms] = useState<string[]>([]);

  const selectedNiches = useMemo(() => new Set(niches), [niches]);

  function toggleNiche(niche: string) {
    setNiches((current) =>
      current.includes(niche)
        ? current.filter((item) => item !== niche)
        : current.length < 3
          ? [...current, niche]
          : current
    );
  }

  return (
    <DemoShell title="Settings Demo">
      <div className="space-y-6">
        <DemoModeBanner storageKey="public-demo-banner-settings" />
        {showInstagramGate ? (
          <div className="flex items-start justify-between rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <div>
              <p className="font-semibold">
                Instagram analytics require a Creator or Business account. Personal accounts are not supported by Instagram&apos;s API.
              </p>
              <a
                className="mt-1 inline-block font-semibold text-brand"
                href="https://help.instagram.com/502981923235522"
                rel="noreferrer"
                target="_blank"
              >
                Learn How to Switch
              </a>
            </div>
            <button onClick={() => setShowInstagramGate(false)} type="button">
              Dismiss
            </button>
          </div>
        ) : null}
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <h2 className="text-xl font-bold">Profile</h2>
            <div className="mt-4 space-y-3">
              <Input value={username} onChange={(event) => setUsername(event.target.value)} />
              <Input value={demoSettingsSummary.email} readOnly />
              <Button>Saved in Demo</Button>
            </div>
          </Card>
          <Card>
            <h2 className="text-xl font-bold">Appearance</h2>
            <label className="mt-4 flex items-center justify-between">
              <span>Dark mode</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(event) => {
                  const enabled = event.target.checked;
                  setDarkMode(enabled);
                  document.documentElement.classList.toggle("dark", enabled);
                }}
              />
            </label>
          </Card>
          <Card>
            <h2 className="text-xl font-bold">Niche Preferences</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {nicheList.map((niche) => (
                <button
                  type="button"
                  key={niche}
                  onClick={() => toggleNiche(niche)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    selectedNiches.has(niche) ? "bg-brand text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {niche}
                </button>
              ))}
            </div>
            <Button className="mt-4">Preferences Saved</Button>
          </Card>
          <Card>
            <h2 className="text-xl font-bold">Platform Connections</h2>
            <div className="mt-4 space-y-3">
              {demoConnectedPlatforms.map((platform) => (
                <div key={platform.platform} className="flex items-center justify-between rounded-lg border border-slate-100 p-4 dark:border-slate-700">
                  <div>
                    <p className="font-semibold capitalize">{platform.platform}</p>
                    <p className="text-sm text-slate-500">
                      {deletedPlatforms.includes(platform.platform)
                        ? "Disconnected - your historical data is preserved. Reconnect to resume."
                        : "Preview connection state"}
                    </p>
                  </div>
                  <Button
                    className="bg-slate-700 hover:bg-slate-800"
                    onClick={() => setDeletedPlatforms((current) => [...new Set([...current, platform.platform])])}
                  >
                    {deletedPlatforms.includes(platform.platform) ? "Reconnect Preview" : "Connect Preview"}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="text-xl font-bold">API Quota</h2>
            <div className="mt-4 space-y-4">
              {demoQuotaUsage.map((usage) => {
                const percentage = Math.min(100, Math.round((usage.callCount / usage.limit) * 100));
                const barColor = percentage > 80 ? "bg-rose-500" : percentage >= 60 ? "bg-amber-500" : "bg-emerald-500";
                return (
                  <div key={usage.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="capitalize">{usage.platform.replace("_", " ")}</span>
                      <span>
                        {usage.callCount} / {usage.limit} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-200">
                      <div className={`h-3 rounded-full ${barColor}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                You&apos;re approaching the X API limit for this month. Posting and analytics may stop working soon.
              </div>
            </div>
          </Card>
          <Card className="xl:col-span-2">
            <h2 className="text-xl font-bold text-rose-700">Danger Zone</h2>
            <p className="mt-2 text-sm text-slate-500">Preview destructive actions safely without touching any real data.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {["youtube", "instagram", "facebook", "twitter"].map((platform) => (
                <Button key={platform} className="bg-rose-600 hover:bg-rose-700" onClick={() => setDangerPlatform(platform)}>
                  Delete {platform} data
                </Button>
              ))}
            </div>
          </Card>
        </div>
        <Modal open={Boolean(dangerPlatform)} onClose={() => setDangerPlatform(null)}>
          <h3 className="text-xl font-bold">Delete platform data?</h3>
          <p className="mt-2 text-sm text-slate-500">This is only a demo preview. No production analytics will be deleted.</p>
          <div className="mt-4 flex justify-end gap-3">
            <Button className="bg-slate-700 hover:bg-slate-800" onClick={() => setDangerPlatform(null)}>
              Cancel
            </Button>
            <Button
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => {
                if (dangerPlatform) {
                  setDeletedPlatforms((current) => [...new Set([...current, dangerPlatform])]);
                }
                setDangerPlatform(null);
              }}
            >
              Confirm Demo Delete
            </Button>
          </div>
        </Modal>
      </div>
    </DemoShell>
  );
}

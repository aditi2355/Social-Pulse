"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, CheckCircleIcon, Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { apiClient } from "@/lib/client/apiClient";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { AuthGate } from "@/components/auth/AuthGate";

export default function OnboardingPage() {
  const user = useAuthStore((state) => state.user);
  const [username, setUsername] = useState(user?.username ?? "");
  const [niches, setNiches] = useState<string[]>(user?.niches ?? []);
  const [step, setStep] = useState(1);
  const setUser = useAuthStore((state) => state.setUser);
  const nicheOptions = ["Tech", "Finance", "Fitness", "Food", "Travel", "Gaming", "Beauty", "Education", "Entertainment", "Business", "Other"];
  const platformOptions = [
    { key: "youtube", label: "YouTube", description: "Track long-form videos, Shorts, and channel growth.", icon: Youtube, accent: "text-rose-600" },
    { key: "instagram", label: "Instagram", description: "Connect Reels, posts, and audience insights.", icon: Instagram, accent: "text-fuchsia-600" },
    { key: "facebook", label: "Facebook", description: "Monitor page performance and content reach.", icon: Facebook, accent: "text-blue-600" },
    { key: "twitter", label: "X", description: "Follow post performance and engagement velocity.", icon: Twitter, accent: "text-slate-900 dark:text-white" }
  ] as const;
  const platformsQuery = useQuery({
    queryKey: ["onboarding-platform-status"],
    queryFn: () =>
      apiClient<{
        platforms: Array<{
          platform: string;
          connected: boolean;
          status: string;
          tokenStatus: string;
        }>;
      }>("/api/platforms/status")
  });

  useEffect(() => {
    if (user?.username) {
      setUsername(user.username);
    }
    if (user?.niches?.length) {
      setNiches(user.niches);
    }
  }, [user]);

  function toggleNiche(niche: string) {
    setNiches((current) => (current.includes(niche) ? current.filter((item) => item !== niche) : current.length < 3 ? [...current, niche] : current));
  }

  const connectedPlatforms = useMemo(
    () => (platformsQuery.data?.platforms ?? []).filter((platform) => platform.connected).map((platform) => platform.platform),
    [platformsQuery.data?.platforms]
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const response = await apiClient<{
      user: {
        id: string;
        email: string;
        username: string;
        onboardingComplete: boolean;
        niches: string[];
      };
    }>("/api/user", {
      method: "PATCH",
      body: JSON.stringify({ username, niches, onboardingComplete: true })
    });
    setUser(response.user);
    setStep(3);
  }

  return (
    <AuthGate>
      <main className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-slatebg">
        <Card className="w-full max-w-2xl">
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-500">
              <span>Step {step} / 3</span>
              <span>{step === 1 ? "Choose niches" : step === 2 ? "Connect platforms" : "Complete setup"}</span>
            </div>
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex flex-1 items-center gap-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step >= item ? "bg-brand text-white" : "bg-slate-200 text-slate-600"}`}>{item}</div>
                  <div className={`h-1 flex-1 rounded-full ${step > item ? "bg-brand" : "bg-slate-200"}`} />
                </div>
              ))}
            </div>
          </div>
          {step === 1 ? (
            <>
              <h1 className="text-3xl font-bold">What kind of content do you create?</h1>
              <p className="mt-2 text-slate-500">Select at least one niche to personalize your dashboard.</p>
              <div className="mt-6 space-y-6">
                <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Display name" />
                <div className="flex flex-wrap gap-3">
                  {nicheOptions.map((niche) => (
                    <button
                      type="button"
                      key={niche}
                      onClick={() => toggleNiche(niche)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${niches.includes(niche) ? "bg-brand text-white" : "bg-slate-100 text-slate-700"}`}
                    >
                      {niche}
                    </button>
                  ))}
                </div>
                <Button disabled={!username || niches.length < 1} onClick={() => setStep(2)}>
                  Continue
                </Button>
              </div>
            </>
          ) : null}
          {step === 2 ? (
            <>
              <h1 className="text-3xl font-bold">Connect Your Accounts</h1>
              <p className="mt-2 text-slate-500">Link any platforms you already use, or skip for now and explore the app with demo data.</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {platformOptions.map((platform) => {
                  const Icon = platform.icon;
                  const isConnected = connectedPlatforms.includes(platform.key);
                  return (
                    <Card key={platform.key} className="border border-slate-200">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <Icon className={platform.accent} size={20} />
                            <p className="text-lg font-semibold">{platform.label}</p>
                          </div>
                          <p className="mt-2 text-sm text-slate-500">{platform.description}</p>
                        </div>
                        {isConnected ? <CheckCircleIcon className="text-emerald-500" size={20} /> : null}
                      </div>
                      <a href={`/api/platforms/connect/${platform.key}`}>
                        <Button className="mt-4">{isConnected ? "Reconnect" : "Connect"}</Button>
                      </a>
                    </Card>
                  );
                })}
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button className="text-sm font-semibold text-brand" onClick={() => setStep(3)}>
                  Skip for now
                </button>
                <Button onClick={() => setStep(3)}>Continue</Button>
              </div>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 rounded-full bg-emerald-100 p-4 text-emerald-600 animate-pulse">
                  <CheckCircle2 size={36} />
                </div>
                <h1 className="text-3xl font-bold">You&apos;re All Set</h1>
                <p className="mt-2 text-slate-500">Connected {connectedPlatforms.length} platforms. Tracking {niches.length} niches.</p>
                <form onSubmit={handleSubmit} className="mt-6">
                  <Button type="submit">Go to Dashboard</Button>
                </form>
              </div>
            </>
          ) : null}
        </Card>
      </main>
    </AuthGate>
  );
}

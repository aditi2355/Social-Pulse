"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/client/apiClient";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      await apiClient("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form)
      });
      await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false
      });
      router.push("/onboarding");
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to register.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-slatebg">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-bold">Create Account</h1>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <Input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <Input placeholder="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
          <Input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <p className="text-sm text-slate-500">Username must be at least 3 characters and can only use letters, numbers, and underscores.</p>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <Button className="w-full" type="submit">
            Continue
          </Button>
        </form>
        <p className="mt-4 text-sm text-slate-500">
          Already have an account?{" "}
          <Link className="font-semibold text-brand" href="/auth/login">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}

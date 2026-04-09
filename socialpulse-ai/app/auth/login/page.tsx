"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });

    if (result?.error) {
      setError("Invalid email or password. If you are new here, create an account first.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-slatebg">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-bold">Login</h1>
        <p className="mt-2 text-slate-500">Sign in to your creator intelligence workspace.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
          <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="Password" />
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <Button className="w-full" type="submit">
            Sign In
          </Button>
        </form>
        <p className="mt-3 text-sm text-slate-500">Use an account created in this deployed environment. The local demo seed is not available here.</p>
        <p className="mt-4 text-sm text-slate-500">
          Need an account?{" "}
          <Link className="font-semibold text-brand" href="/auth/register">
            Register
          </Link>
        </p>
      </Card>
    </main>
  );
}

"use client";

import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profile } from "@/data/profile";
import { authClient } from "@/lib/auth-client";
import { initialsOf } from "@/lib/utils";

export function AdminLoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  useEffect(() => {
    if (!session?.user) return;
    if (session.user.role === "admin") {
      router.replace("/admin/dashboard");
      router.refresh();
      return;
    }
    setError("This account does not have administrator access.");
    void authClient.signOut();
  }, [session, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      try {
        const { error: signInError } = await authClient.signIn.email({
          email,
          password,
        });
        if (signInError) {
          setError(
            signInError.message ?? "Invalid email or password. Please try again.",
          );
          return;
        }
        const { data: verified } = await authClient.getSession();
        if (verified?.user?.role !== "admin") {
          await authClient.signOut();
          setError("This account does not have administrator access.");
          return;
        }
        router.replace("/admin/dashboard");
        router.refresh();
      } catch {
        setError("Unable to reach the authentication service. Please try again.");
      }
    });
  }

  const busy = pending || sessionPending;

  return (
    <div className="relative w-full max-w-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-accent/10 blur-3xl"
      />
      <div className="relative rounded-2xl border border-border bg-surface p-7 shadow-2xl shadow-foreground/5 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-xl bg-accent font-mono text-sm font-bold text-accent-foreground shadow-lg shadow-accent/25"
          >
            {initialsOf(profile.name)}
          </span>
          <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent-soft">
            Portfolio CMS
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Sign in with your administrator credentials to manage content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="admin@example.com"
              required
              disabled={busy}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <div className="relative">
              <Input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                disabled={busy}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={busy}
            className="w-full"
          >
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <LockKeyhole aria-hidden="true" />
            )}
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="mt-7 border-t border-border pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}

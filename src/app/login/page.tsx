"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, Shield, BookOpen, Users } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePortal } from "@/components/providers/portal-provider";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";
import { getDashboardPath } from "@/lib/utils";
import { loginSchema } from "@/lib/validators";
import type { Role } from "@/lib/types";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { login, loginAsRole, notify } = usePortal();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    const res = login(parsed.data.email, parsed.data.password);
    if (!res.ok || !res.data) {
      setFormError(res.error ?? "Login failed.");
      return;
    }
    notify(`Welcome back, ${res.data.fullName}!`, "success");
    router.push(nextPath || getDashboardPath(res.data.role));
  }

  function handleQuickDemo(role: Role) {
    const res = loginAsRole(role);
    if (!res.ok || !res.data) {
      setFormError(res.error ?? "Demo login failed.");
      return;
    }
    notify(`Signed in as ${res.data.fullName} (${role})`, "info");
    router.push(nextPath && role === "PARENT" ? nextPath : getDashboardPath(res.data.role));
  }

  return (
    <div className="w-full max-w-4xl grid gap-6 lg:grid-cols-12 items-start">
      <Card className="animate__animated animate__fadeInUp p-6 sm:p-8 lg:col-span-7">
        <div className="mb-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Welcome back to EduNest
          </h1>
          <p className="mt-1 text-sm text-muted">
            Log in with your email and password to access your dashboard.
          </p>
        </div>

        {formError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email Address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <div>
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <div className="mt-1.5 text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg">
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to EduNest?{" "}
          <Link href="/signup" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </Card>

      {/* Quick Demo Switcher for Frontend Preview */}
      <Card className="animate__animated animate__fadeInRight anim-delay-1 p-6 lg:col-span-5 bg-surface-muted/50">
        <p className="text-xs font-bold uppercase tracking-wide text-brand">
          Frontend Preview Mode
        </p>
        <h2 className="mt-1 font-display text-lg font-bold text-foreground">
          Try each role in 1 click
        </h2>
        <p className="mt-1 text-xs text-muted">
          These buttons let you explore every dashboard before connecting AWS Cognito. They will be removed once Cognito auth is wired in Phase 3.
        </p>

        <div className="mt-4 space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon =
              acc.role === "ADMIN" ? Shield : acc.role === "TEACHER" ? BookOpen : Users;
            return (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleQuickDemo(acc.role)}
                className="flex w-full items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-left transition-all hover:border-brand/40 hover:shadow-sm cursor-pointer"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{acc.label}</p>
                  <p className="truncate text-xs text-muted">{acc.email}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{acc.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="skeleton h-[440px] w-full max-w-4xl rounded-2xl" />}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

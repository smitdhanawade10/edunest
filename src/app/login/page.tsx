"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePortal } from "@/components/providers/portal-provider";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/lib/types";
import { getDashboardPath } from "@/lib/utils";
import { loginSchema } from "@/lib/validators";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { setCurrentUser, notify } = usePortal();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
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
    setSubmitting(true);
    try {
      const data = await apiRequest<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setCurrentUser(data.user);
      notify(`Welcome back, ${data.user.fullName}!`, "success");
      router.push(
        nextPath && data.user.role === "PARENT"
          ? nextPath
          : getDashboardPath(data.user.role)
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back to your learning hub"
      subtitle="Log in to manage upcoming 1-on-1 sessions, review courses, or approve new mentors."
    >
      <div className="mb-6">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f5c52] to-emerald-600 text-white lg:hidden">
          <GraduationCap className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Log in to EduNest
        </h1>
        <p className="mt-1 text-sm text-muted">
          Sign in securely with your AWS Cognito email and password.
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

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Log in
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        Secured with httpOnly JWT cookies &amp; immutable roles
      </div>

      <p className="mt-5 text-center text-sm text-muted">
        New to EduNest?{" "}
        <Link href="/signup" className="font-bold text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-hero-mesh">
      <Navbar />
      <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="skeleton h-[460px] w-full max-w-5xl rounded-[2rem]" />}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

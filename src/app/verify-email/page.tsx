"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePortal } from "@/components/providers/portal-provider";
import { apiRequest } from "@/lib/api-client";
import { verifyEmailSchema } from "@/lib/validators";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notify } = usePortal();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = verifyEmailSchema.safeParse({ email, code });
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
      await apiRequest("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      notify("Email verified! You can now log in.", "success");
      router.push("/login");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setErrors({ email: "Enter your email address first." });
      return;
    }
    setResending(true);
    setFormError(null);
    try {
      await apiRequest("/api/auth/resend", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      notify("A fresh verification code has been sent to your email.", "info");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not resend code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <Card className="animate__animated animate__fadeInUp w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Verify your email
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Enter the 6-digit verification code sent by AWS Cognito to activate your account.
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
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          label="6-Digit Verification Code"
          name="code"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          error={errors.code}
        />
        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Verify Email
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs text-muted">
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-semibold text-brand hover:underline cursor-pointer disabled:opacity-50"
        >
          {resending ? "Sending..." : "Resend code"}
        </button>
        <Link href="/login" className="hover:text-foreground">
          Back to log in
        </Link>
      </div>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-hero-mesh">
      <Navbar />
      <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="skeleton h-[420px] w-full max-w-md rounded-2xl" />}>
          <VerifyEmailForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

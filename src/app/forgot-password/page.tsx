"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePortal } from "@/components/providers/portal-provider";
import { apiRequest } from "@/lib/api-client";
import {
  forgotPasswordConfirmSchema,
  forgotPasswordRequestSchema,
} from "@/lib/validators";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { notify } = usePortal();

  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = forgotPasswordRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setErrors({ email: parsed.error.issues[0]?.message ?? "Enter a valid email." });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setStep("confirm");
      notify("If an account exists for that email, a reset code has been sent.", "info");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not send reset code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsed = forgotPasswordConfirmSchema.safeParse({
      email,
      code,
      newPassword,
    });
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
      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      notify("Password updated! Please log in with your new password.", "success");
      router.push("/login");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-hero-mesh">
      <Navbar />
      <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
        <Card className="animate__animated animate__fadeInUp w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              {step === "request" ? "Reset your password" : "Choose a new password"}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {step === "request"
                ? "Enter your account email and we'll send a 6-digit reset code via Cognito."
                : `Enter the code sent to ${email} and set a strong new password.`}
            </p>
          </div>

          {formError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          {step === "request" ? (
            <form onSubmit={handleRequest} className="space-y-4" noValidate>
              <Input
                label="Email Address"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                Send Reset Code
              </Button>
            </form>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-4" noValidate>
              <Input
                label="6-Digit Reset Code"
                name="code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                error={errors.code}
              />
              <Input
                label="New Password"
                name="newPassword"
                type="password"
                placeholder="Create a strong new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                error={errors.newPassword}
                hint="8+ chars with uppercase, lowercase, number, and symbol."
              />
              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                Reset Password
              </Button>
              <button
                type="button"
                onClick={() => {
                  setStep("request");
                  setFormError(null);
                }}
                className="w-full text-center text-xs font-medium text-muted hover:text-foreground cursor-pointer"
              >
                Use a different email
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-brand hover:underline">
              Back to log in
            </Link>
          </p>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

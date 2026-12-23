"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePortal } from "@/components/providers/portal-provider";
import { apiRequest } from "@/lib/api-client";
import { signupSchema } from "@/lib/validators";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "TEACHER" ? "TEACHER" : "PARENT";

  const { notify } = usePortal();
  const [role, setRole] = useState<"PARENT" | "TEACHER">(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [subjects, setSubjects] = useState("");
  const [experienceYears, setExperienceYears] = useState("2");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      password,
      role,
      subjects: role === "TEACHER" ? subjects : undefined,
      experienceYears: role === "TEACHER" ? experienceYears : undefined,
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
      await apiRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      notify(
        "Account created! Check your email for the 6-digit verification code.",
        "success"
      );
      router.push(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Start personalized 1-on-1 learning"
      subtitle="Join as a Parent to book verified tutors, or apply as a Teacher to publish structured courses and share your expertise."
    >
      <div className="mb-6">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-600 text-white lg:hidden">
          <GraduationCap className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Create your EduNest account
        </h1>
        <p className="mt-1 text-sm text-muted">
          Choose your role below. Only Parents and Teachers can sign up publicly.
        </p>
      </div>

      {/* Role Selector (Parent or Teacher only — Admin cannot sign up) */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setRole("PARENT")}
          className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            role === "PARENT"
              ? "border-brand bg-brand-soft/60 ring-1 ring-brand"
              : "border-border bg-background hover:border-brand/40"
          }`}
        >
          <Users className={`h-5 w-5 ${role === "PARENT" ? "text-brand" : "text-muted"}`} />
          <span className="mt-2 text-sm font-bold text-foreground">Parent</span>
          <span className="mt-0.5 text-xs text-muted">Browse & book slots</span>
        </button>

        <button
          type="button"
          onClick={() => setRole("TEACHER")}
          className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            role === "TEACHER"
              ? "border-brand bg-brand-soft/60 ring-1 ring-brand"
              : "border-border bg-background hover:border-brand/40"
          }`}
        >
          <BookOpen className={`h-5 w-5 ${role === "TEACHER" ? "text-brand" : "text-muted"}`} />
          <span className="mt-2 text-sm font-bold text-foreground">Teacher</span>
          <span className="mt-0.5 text-xs text-muted">Publish courses & teach</span>
        </button>
      </div>

      {role === "TEACHER" && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          New teacher accounts require <strong>admin approval</strong> before you can publish courses.
        </div>
      )}

      {formError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Full Name"
          name="fullName"
          placeholder="e.g., Aarav Mehta"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />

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

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="8+ chars with uppercase, lowercase, number, and symbol (Cognito policy)."
        />

        {role === "TEACHER" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Primary Subjects"
              name="subjects"
              placeholder="e.g., Math, Physics"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
            />
            <Input
              label="Years of Experience"
              name="experienceYears"
              type="number"
              min="0"
              max="60"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              error={errors.experienceYears}
            />
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Create {role === "TEACHER" ? "Teacher" : "Parent"} Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-hero-mesh">
      <Navbar />
      <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="skeleton h-[540px] w-full max-w-5xl rounded-[2rem]" />}>
          <SignupForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

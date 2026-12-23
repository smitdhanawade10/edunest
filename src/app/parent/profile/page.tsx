"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/lib/types";
import { profileSchema } from "@/lib/validators";
import { getInitials } from "@/lib/utils";

export default function ParentProfilePage() {
  const { currentUser, setCurrentUser, notify } = usePortal();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setPhone(currentUser.phone ?? "");
      setBio(currentUser.bio ?? "");
    }
  }, [currentUser]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = profileSchema.safeParse({ fullName, phone, bio });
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
    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      });
      setCurrentUser(data.user);
      notify("Profile updated!", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell allowedRole="PARENT">
      <div className="max-w-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Account Settings
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-muted">
            Your email and role (<code>custom:role</code>) are managed securely by AWS Cognito and cannot be changed here.
          </p>
        </div>

        <Card className="p-6">
          <div className="mb-6 flex items-center gap-4 border-b border-border pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-lg font-bold text-white">
              {getInitials(currentUser?.fullName ?? "P")}
            </div>
            <div>
              <p className="font-display text-lg font-bold text-foreground">
                {currentUser?.fullName}
              </p>
              <p className="text-sm text-muted">{currentUser?.email}</p>
              <Badge tone="brand" className="mt-1.5">
                Immutable Role: PARENT
              </Badge>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
            />
            <Input
              label="Email Address"
              value={currentUser?.email ?? ""}
              disabled
              hint="Verified sign-in email (read-only)."
            />
            <Input
              label="Phone Number (Optional)"
              placeholder="+91 98200 00000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Textarea
              label="Notes / Learning Goals (Optional)"
              rows={3}
              placeholder="e.g., Grade 10 CBSE student preparing for board exams"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardShell>
  );
}

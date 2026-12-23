"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/lib/types";
import { profileSchema } from "@/lib/validators";
import { getInitials } from "@/lib/utils";

export default function TeacherProfilePage() {
  const { currentUser, setCurrentUser, notify } = usePortal();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [subjects, setSubjects] = useState("");
  const [experienceYears, setExperienceYears] = useState("1");
  const [bio, setBio] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setPhone(currentUser.phone ?? "");
      setBio(currentUser.bio ?? "");
      setSubjects(currentUser.teacherProfile?.subjects ?? "");
      setExperienceYears(String(currentUser.teacherProfile?.experienceYears ?? 1));
    }
  }, [currentUser]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = profileSchema.safeParse({
      fullName,
      phone,
      bio,
      subjects,
      experienceYears,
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
    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      });
      setCurrentUser(data.user);
      notify("Teacher profile updated!", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell allowedRole="TEACHER">
      <div className="max-w-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Account Settings
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Teacher Profile
          </h1>
          <p className="mt-1 text-sm text-muted">
            Parents see your bio, subjects, and experience on every course details page.
          </p>
        </div>

        <Card className="p-6">
          <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-border pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-lg font-bold text-white">
              {getInitials(currentUser?.fullName ?? "T")}
            </div>
            <div className="space-y-1">
              <p className="font-display text-lg font-bold text-foreground">
                {currentUser?.fullName}
              </p>
              <p className="text-sm text-muted">{currentUser?.email}</p>
              <div className="flex flex-wrap gap-2">
                <Badge tone="brand">Immutable Role: TEACHER</Badge>
                {currentUser?.teacherProfile && (
                  <StatusBadge status={currentUser.teacherProfile.approvalStatus} />
                )}
              </div>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Subjects Taught"
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
              />
              <Input
                label="Years of Experience"
                type="number"
                min="0"
                max="60"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                error={errors.experienceYears}
              />
            </div>
            <Input
              label="Phone Number (Optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Textarea
              label="Tutor Bio"
              rows={4}
              placeholder="Share your qualifications, teaching philosophy, and grades you specialize in..."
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

"use client";

import React, { useState } from "react";
import { UploadCloud, X, AlertTriangle } from "lucide-react";
import { COURSE_SUBJECTS, type Course } from "@/lib/types";
import { courseSchema, validateImageFile } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export interface CourseFormValues {
  title: string;
  subject: string;
  description: string;
  priceCents: number;
  coverImageKey?: string;
  coverImageUrl?: string;
}

export function CourseForm({
  initialCourse,
  submitLabel,
  isEdit = false,
  onSubmit,
  onCancel,
}: {
  initialCourse?: Course;
  submitLabel: string;
  isEdit?: boolean;
  onSubmit: (values: CourseFormValues) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initialCourse?.title ?? "");
  const [subject, setSubject] = useState(initialCourse?.subject ?? COURSE_SUBJECTS[0]);
  const [description, setDescription] = useState(initialCourse?.description ?? "");
  const [priceInr, setPriceInr] = useState(
    initialCourse ? String(initialCourse.priceCents / 100) : ""
  );
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>(
    initialCourse?.coverImageUrl
  );
  const [coverImageKey, setCoverImageKey] = useState<string | undefined>(
    initialCourse?.coverImageKey
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFileError(validationError);
      e.target.value = "";
      return;
    }

    // In production, this requests a presigned S3 PUT URL from POST /api/uploads/presign.
    // For Phase 1 frontend preview, we read a local data URL and keep the exact key format.
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      setCoverImageUrl(typeof reader.result === "string" ? reader.result : undefined);
      setCoverImageKey(`courses/preview/${Date.now()}.${ext}`);
      setUploading(false);
    };
    reader.onerror = () => {
      setFileError("Could not read image file. Please try another image.");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = courseSchema.safeParse({ title, subject, description, priceInr });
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
    onSubmit({
      title: parsed.data.title,
      subject: parsed.data.subject,
      description: parsed.data.description,
      priceCents: Math.round(parsed.data.priceInr * 100),
      coverImageKey,
      coverImageUrl,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {isEdit && initialCourse?.status === "APPROVED" && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Editing triggers re-approval</p>
            <p className="mt-0.5 text-amber-800">
              Saving changes moves this course back to <strong>Pending Review</strong> and hides it from parents until an admin re-approves it.
            </p>
          </div>
        </div>
      )}

      <Card className="space-y-5 p-6">
        <Input
          label="Course Title"
          name="title"
          placeholder="e.g., Algebra & Quadratic Mastery (Grade 9–10)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            error={errors.subject}
          >
            {COURSE_SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </Select>

          <Input
            label="Price per Session (INR ₹)"
            name="priceInr"
            type="number"
            min="0"
            step="1"
            placeholder="e.g., 650"
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
            error={errors.priceInr}
            hint="No payment gateway required — shown to parents as class fee."
          />
        </div>

        <Textarea
          label="Course Description"
          name="description"
          rows={5}
          placeholder="Describe what students will learn, target grade level, teaching style, and expected outcomes..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
          hint={`${description.length}/1500 characters`}
        />

        {/* Cover Image Upload (S3 presigned flow ready) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Cover Image <span className="font-normal text-muted">(Optional · JPG, PNG, WebP · Max 2 MB)</span>
          </label>

          {coverImageUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImageUrl}
                alt="Course cover preview"
                className="aspect-[16/9] max-h-64 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setCoverImageUrl(undefined);
                  setCoverImageKey(undefined);
                }}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-zinc-900/75 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-zinc-900"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-6 py-9 text-center transition-colors hover:border-brand/50 hover:bg-brand-soft/30">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {uploading ? "Processing image..." : "Click to upload a cover image"}
              </p>
              <p className="mt-1 text-xs text-muted">
                PNG, JPG, or WebP up to 2 MB (uploaded privately to AWS S3 via presigned URL)
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
          )}

          {fileError && <p className="text-xs font-medium text-rose-600">{fileError}</p>}
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={uploading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

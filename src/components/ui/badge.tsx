import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-surface-muted text-zinc-700 border-border",
    brand: "bg-brand-soft text-brand border-brand/20",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-sky-50 text-sky-700 border-sky-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "APPROVED":
    case "ACTIVE":
      return <Badge tone="success">{status === "ACTIVE" ? "Active" : "Approved"}</Badge>;
    case "PENDING":
    case "PENDING_REVIEW":
      return <Badge tone="warning">Pending Review</Badge>;
    case "REJECTED":
      return <Badge tone="danger">Rejected</Badge>;
    case "CANCELLED":
      return <Badge tone="neutral">Cancelled</Badge>;
    case "BLOCKED":
      return <Badge tone="danger">Blocked</Badge>;
    default:
      return <Badge tone="neutral">{status}</Badge>;
  }
}

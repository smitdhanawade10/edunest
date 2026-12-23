import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Course, Role } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(priceCents: number): string {
  const amount = priceCents / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatSlotRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const datePart = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(start);
  const timeFmt = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} · ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function getDashboardPath(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "TEACHER":
      return "/teacher/dashboard";
    case "PARENT":
      return "/parent/dashboard";
  }
}

export function getCoverGradient(theme: Course["coverTheme"]): string {
  switch (theme) {
    case "amber":
      return "from-amber-600 via-orange-500 to-amber-400";
    case "indigo":
      return "from-teal-800 via-emerald-700 to-teal-500";
    case "rose":
      return "from-rose-700 via-rose-600 to-orange-500";
    case "emerald":
      return "from-emerald-800 via-teal-700 to-emerald-500";
    case "slate":
      return "from-slate-800 via-teal-900 to-emerald-700";
    case "teal":
    default:
      return "from-teal-900 via-[#0f5c52] to-emerald-600";
  }
}

export function pickCoverTheme(subject: string): Course["coverTheme"] {
  const lower = subject.toLowerCase();
  if (lower.includes("math")) return "teal";
  if (lower.includes("phys")) return "indigo";
  if (lower.includes("chem")) return "amber";
  if (lower.includes("bio")) return "emerald";
  if (lower.includes("eng")) return "rose";
  if (lower.includes("comp")) return "slate";
  return "teal";
}

export function generateId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

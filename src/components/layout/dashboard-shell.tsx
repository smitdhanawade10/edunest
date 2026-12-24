"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
  X,
  ArrowLeft,
} from "lucide-react";
import { usePortal } from "@/components/providers/portal-provider";
import type { Role } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSkeleton } from "@/components/ui/card";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<Role, NavItem[]> = {
  PARENT: [
    { href: "/parent/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/parent/courses", label: "Browse Courses", icon: BookOpen },
    { href: "/parent/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/parent/profile", label: "Profile", icon: UserCog },
  ],
  TEACHER: [
    { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/teacher/courses", label: "My Courses", icon: BookOpen },
    { href: "/teacher/courses/new", label: "Create Course", icon: PlusCircle },
    { href: "/teacher/bookings", label: "Bookings Received", icon: CalendarCheck },
    { href: "/teacher/profile", label: "Profile", icon: UserCog },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/teachers", label: "Teacher Approvals", icon: UserCheck },
    { href: "/admin/courses", label: "Course Approvals", icon: ShieldCheck },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/bookings", label: "All Bookings", icon: CalendarCheck },
  ],
};

export function DashboardShell({
  allowedRole,
  children,
}: {
  allowedRole: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, currentUser, logout } = usePortal();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <GraduationCap className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          Please log in to your {allowedRole.toLowerCase()} account to continue.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/login">
            <Button>Go to Login</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (currentUser.role !== allowedRole) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <Badge tone="danger" className="mb-3">
          403 · Access Denied
        </Badge>
        <h1 className="font-display text-2xl font-bold text-foreground">
          You don&apos;t have access here
        </h1>
        <p className="mt-2 text-sm text-muted">
          This area is reserved for <strong>{allowedRole}</strong> accounts. You are currently signed in as{" "}
          <strong>{currentUser.role}</strong>.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/access-denied">
            <Button variant="outline">Details</Button>
          </Link>
          <Link href={`/${currentUser.role.toLowerCase()}/dashboard`}>
            <Button>My Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const navItems = ROLE_NAV[allowedRole];

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f5c52] to-emerald-600 text-white shadow-sm">
            <GraduationCap className="h-4.5 w-4.5" />
          </span>
          <span>
            Edu<span className="text-brand">Nest</span>
          </span>
        </Link>
        <button
          type="button"
          className="rounded-lg p-1 text-muted hover:bg-surface-muted lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-xl border border-border bg-background p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
              {getInitials(currentUser.fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{currentUser.fullName}</p>
              <p className="truncate text-xs text-muted">{currentUser.role} Portal</p>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === `/${allowedRole.toLowerCase()}/courses`
              ? pathname === item.href ||
                (pathname.startsWith(`${item.href}/`) && !pathname.endsWith("/new"))
              : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-soft text-brand"
                  : "text-muted hover:bg-surface-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-border p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="animate__animated animate__fadeIn animate__faster fixed inset-0 bg-zinc-900/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate__animated animate__slideInLeft animate__faster relative z-10 h-full w-72 max-w-[85vw] bg-surface shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-base font-bold text-foreground">
            EduNest · {allowedRole.charAt(0) + allowedRole.slice(1).toLowerCase()}
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
            {getInitials(currentUser.fullName)}
          </div>
        </header>

        <main
          key={pathname}
          className="animate__animated animate__fadeIn animate__faster mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

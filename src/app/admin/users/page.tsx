"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Ban, Loader2, Search, ShieldCheck, Users } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/lib/types";
import { formatDate, getInitials } from "@/lib/utils";

export default function AdminUsersPage() {
  const { currentUser, notify } = usePortal();
  const [users, setUsers] = useState<User[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [roleFilter, setRoleFilter] = useState<"ALL" | "PARENT" | "TEACHER" | "ADMIN">("ALL");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== "ALL") params.set("role", roleFilter);
      if (query.trim()) params.set("q", query.trim());
      const data = await apiRequest<{ users: User[] }>(
        `/api/admin/users?${params.toString()}`
      );
      setUsers(data.users);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load users.", "error");
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [roleFilter, query, notify]);

  useEffect(() => {
    if (currentUser?.role !== "ADMIN") return;
    const isFirst = initialLoading && users.length === 0;
    const timer = setTimeout(() => {
      loadUsers(isFirst);
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, roleFilter, query]);

  async function handleToggleBlock(
    userId: string,
    name: string,
    isCurrentlyBlocked: boolean
  ) {
    setBusyId(userId);
    try {
      await apiRequest(`/api/admin/users/${userId}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !isCurrentlyBlocked }),
      });
      notify(
        isCurrentlyBlocked ? `${name} has been unblocked.` : `${name} has been blocked.`,
        isCurrentlyBlocked ? "success" : "info"
      );
      await loadUsers();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Action failed.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <DashboardShell allowedRole="ADMIN">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Admin Moderation
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Users
          </h1>
          <p className="mt-1 text-sm text-muted">
            View all registered accounts and block or unblock access. Blocked users are rejected on every server API request.
          </p>
        </div>

        <Card className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              placeholder="Search by name or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-background p-1">
            {(["ALL", "PARENT", "TEACHER", "ADMIN"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  roleFilter === tab
                    ? "bg-brand text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </Card>

        {isUpdating && !initialLoading && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Updating users...
          </div>
        )}

        {initialLoading ? (
          <DashboardSkeleton />
        ) : users.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No users match your search"
            description="Try a different keyword or role filter."
          />
        ) : (
          <Card className={`overflow-hidden transition-opacity duration-200 ${isUpdating ? "opacity-60" : "opacity-100"}`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-border bg-background text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Joined</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => {
                    const isSelf = currentUser?.id === user.id;
                    return (
                      <tr key={user.id} className="hover:bg-surface-muted/40">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                              {getInitials(user.fullName)}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{user.fullName}</p>
                              <p className="text-xs text-muted">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge tone={user.role === "ADMIN" ? "info" : "brand"}>
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {user.isBlocked ? (
                              <StatusBadge status="BLOCKED" />
                            ) : (
                              <Badge tone="success">Active</Badge>
                            )}
                            {user.role === "TEACHER" && user.teacherProfile && (
                              <StatusBadge status={user.teacherProfile.approvalStatus} />
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-muted">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {isSelf ? (
                            <span className="text-xs text-muted">Current admin</span>
                          ) : (
                            <Button
                              variant={user.isBlocked ? "secondary" : "outline"}
                              size="sm"
                              loading={busyId === user.id}
                              className={
                                user.isBlocked
                                  ? ""
                                  : "text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                              }
                              onClick={() =>
                                handleToggleBlock(user.id, user.fullName, user.isBlocked)
                              }
                            >
                              {user.isBlocked ? (
                                <>
                                  <ShieldCheck className="h-4 w-4" />
                                  Unblock
                                </>
                              ) : (
                                <>
                                  <Ban className="h-4 w-4" />
                                  Block
                                </>
                              )}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}

"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_BOOKINGS,
  INITIAL_COURSES,
  INITIAL_SLOTS,
  INITIAL_USERS,
} from "@/lib/mock-data";
import type { Booking, Course, Role, TimeSlot, User } from "@/lib/types";
import { generateId, pickCoverTheme } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  role: "TEACHER" | "PARENT";
  subjects?: string;
  experienceYears?: number;
}

interface CourseInput {
  title: string;
  subject: string;
  description: string;
  priceCents: number;
  coverImageKey?: string;
  coverImageUrl?: string;
}

interface PersistedState {
  users: User[];
  courses: Course[];
  slots: TimeSlot[];
  bookings: Booking[];
  currentUserId: string | null;
}

const STORAGE_KEY = "edunest_portal_state_v1";

interface PortalContextValue {
  ready: boolean;
  users: User[];
  courses: Course[];
  slots: TimeSlot[];
  bookings: Booking[];
  currentUser: User | null;
  // Derived helpers
  getUserById: (id: string) => User | undefined;
  getCourseById: (id: string) => Course | undefined;
  getSlotById: (id: string) => TimeSlot | undefined;
  getActiveBookingForSlot: (slotId: string) => Booking | undefined;
  getApprovedCourses: () => Course[];
  // Toast
  notify: (message: string, type?: ToastType) => void;
  // Auth actions
  signup: (input: SignupInput) => ActionResult<{ email: string }>;
  verifyEmail: (email: string, code: string) => ActionResult;
  login: (email: string, password?: string) => ActionResult<User>;
  loginAsRole: (role: Role) => ActionResult<User>;
  logout: () => void;
  updateProfile: (data: {
    fullName: string;
    phone?: string;
    bio?: string;
    subjects?: string;
    experienceYears?: number;
  }) => ActionResult;
  // Teacher actions
  createCourse: (input: CourseInput) => ActionResult<Course>;
  updateCourse: (courseId: string, input: CourseInput) => ActionResult<Course>;
  deleteCourse: (courseId: string) => ActionResult;
  addSlot: (courseId: string, startIso: string, endIso: string) => ActionResult<TimeSlot>;
  deleteSlot: (slotId: string) => ActionResult;
  // Parent actions
  bookSlot: (slotId: string, notes?: string) => ActionResult<Booking>;
  cancelBooking: (bookingId: string, reason?: string) => ActionResult;
  // Admin actions
  reviewTeacher: (
    userId: string,
    decision: "APPROVED" | "REJECTED",
    reason?: string
  ) => ActionResult;
  reviewCourse: (
    courseId: string,
    decision: "APPROVED" | "REJECTED",
    reason?: string
  ) => ActionResult;
  toggleBlockUser: (userId: string) => ActionResult;
  // Demo helper
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function loadInitialState(): PersistedState {
  if (typeof window === "undefined") {
    return {
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      slots: INITIAL_SLOTS,
      bookings: INITIAL_BOOKINGS,
      currentUserId: null,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        users: INITIAL_USERS,
        courses: INITIAL_COURSES,
        slots: INITIAL_SLOTS,
        bookings: INITIAL_BOOKINGS,
        currentUserId: null,
      };
    }
    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.courses)) {
      throw new Error("Invalid persisted state");
    }
    return parsed;
  } catch {
    return {
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      slots: INITIAL_SLOTS,
      bookings: INITIAL_BOOKINGS,
      currentUserId: null,
    };
  }
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [slots, setSlots] = useState<TimeSlot[]>(INITIAL_SLOTS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const loaded = loadInitialState();
    setUsers(loaded.users);
    setCourses(loaded.courses);
    setSlots(loaded.slots);
    setBookings(loaded.bookings);
    setCurrentUserId(loaded.currentUserId);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      const payload: PersistedState = { users, courses, slots, bookings, currentUserId };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors (e.g., large preview data URLs)
    }
  }, [ready, users, courses, slots, bookings, currentUserId]);

  const notify = useCallback((message: string, type: ToastType = "success") => {
    const id = generateId("toast");
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    const found = users.find((u) => u.id === currentUserId) ?? null;
    if (found?.isBlocked) return null;
    return found;
  }, [currentUserId, users]);

  const getUserById = useCallback(
    (id: string) => users.find((u) => u.id === id),
    [users]
  );

  const getCourseById = useCallback(
    (id: string) => courses.find((c) => c.id === id),
    [courses]
  );

  const getSlotById = useCallback(
    (id: string) => slots.find((s) => s.id === id),
    [slots]
  );

  const getActiveBookingForSlot = useCallback(
    (slotId: string) => bookings.find((b) => b.slotId === slotId && b.status === "ACTIVE"),
    [bookings]
  );

  const getApprovedCourses = useCallback(() => {
    return courses.filter((course) => {
      if (course.status !== "APPROVED") return false;
      const teacher = users.find((u) => u.id === course.teacherId);
      if (!teacher || teacher.isBlocked) return false;
      return teacher.teacherProfile?.approvalStatus === "APPROVED";
    });
  }, [courses, users]);

  const signup = useCallback(
    (input: SignupInput): ActionResult<{ email: string }> => {
      const normalized = input.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const newUser: User = {
        id: generateId("usr"),
        email: normalized,
        fullName: input.fullName.trim(),
        role: input.role,
        isBlocked: false,
        emailVerified: false,
        createdAt: new Date().toISOString(),
        teacherProfile:
          input.role === "TEACHER"
            ? {
                subjects: input.subjects?.trim() || "General Studies",
                experienceYears: input.experienceYears ?? 1,
                approvalStatus: "PENDING",
              }
            : undefined,
      };
      setUsers((prev) => [newUser, ...prev]);
      return { ok: true, data: { email: normalized } };
    },
    [users]
  );

  const verifyEmail = useCallback(
    (email: string, code: string): ActionResult => {
      const normalized = email.trim().toLowerCase();
      const target = users.find((u) => u.email.toLowerCase() === normalized);
      if (!target) {
        return { ok: false, error: "No account found for that email address." };
      }
      if (!/^\d{6}$/.test(code.trim())) {
        return { ok: false, error: "Enter a valid 6-digit verification code." };
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, emailVerified: true } : u))
      );
      return { ok: true };
    },
    [users]
  );

  const login = useCallback(
    (email: string): ActionResult<User> => {
      const normalized = email.trim().toLowerCase();
      const target = users.find((u) => u.email.toLowerCase() === normalized);
      if (!target) {
        return { ok: false, error: "Invalid email or password." };
      }
      if (!target.emailVerified) {
        return {
          ok: false,
          error: "Please verify your email address before logging in.",
        };
      }
      if (target.isBlocked) {
        return {
          ok: false,
          error: "Your account has been blocked by an administrator.",
        };
      }
      setCurrentUserId(target.id);
      return { ok: true, data: target };
    },
    [users]
  );

  const loginAsRole = useCallback(
    (role: Role): ActionResult<User> => {
      const target = users.find((u) => u.role === role && !u.isBlocked && u.emailVerified);
      if (!target) {
        return { ok: false, error: `No active demo ${role.toLowerCase()} account found.` };
      }
      setCurrentUserId(target.id);
      return { ok: true, data: target };
    },
    [users]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    notify("You have been logged out.", "info");
  }, [notify]);

  const updateProfile = useCallback(
    (data: {
      fullName: string;
      phone?: string;
      bio?: string;
      subjects?: string;
      experienceYears?: number;
    }): ActionResult => {
      if (!currentUser) return { ok: false, error: "You must be logged in." };
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUser.id) return u;
          return {
            ...u,
            fullName: data.fullName.trim(),
            phone: data.phone?.trim() || undefined,
            bio: data.bio?.trim() || undefined,
            teacherProfile:
              u.role === "TEACHER" && u.teacherProfile
                ? {
                    ...u.teacherProfile,
                    subjects: data.subjects?.trim() || u.teacherProfile.subjects,
                    experienceYears:
                      data.experienceYears ?? u.teacherProfile.experienceYears,
                  }
                : u.teacherProfile,
          };
        })
      );
      return { ok: true };
    },
    [currentUser]
  );

  const createCourse = useCallback(
    (input: CourseInput): ActionResult<Course> => {
      if (!currentUser || currentUser.role !== "TEACHER") {
        return { ok: false, error: "Only teachers can create courses." };
      }
      if (currentUser.teacherProfile?.approvalStatus !== "APPROVED") {
        return {
          ok: false,
          error: "Your teacher account must be approved by an admin before publishing courses.",
        };
      }
      const now = new Date().toISOString();
      const newCourse: Course = {
        id: generateId("crs"),
        teacherId: currentUser.id,
        title: input.title.trim(),
        subject: input.subject.trim(),
        description: input.description.trim(),
        priceCents: input.priceCents,
        coverImageKey: input.coverImageKey,
        coverImageUrl: input.coverImageUrl,
        coverTheme: pickCoverTheme(input.subject),
        status: "PENDING_REVIEW",
        createdAt: now,
        updatedAt: now,
      };
      setCourses((prev) => [newCourse, ...prev]);
      return { ok: true, data: newCourse };
    },
    [currentUser]
  );

  const updateCourse = useCallback(
    (courseId: string, input: CourseInput): ActionResult<Course> => {
      if (!currentUser || currentUser.role !== "TEACHER") {
        return { ok: false, error: "Only teachers can edit courses." };
      }
      const existing = courses.find((c) => c.id === courseId);
      if (!existing) return { ok: false, error: "Course not found." };
      if (existing.teacherId !== currentUser.id) {
        return { ok: false, error: "You can only edit your own courses." };
      }
      const updated: Course = {
        ...existing,
        title: input.title.trim(),
        subject: input.subject.trim(),
        description: input.description.trim(),
        priceCents: input.priceCents,
        coverImageKey: input.coverImageKey ?? existing.coverImageKey,
        coverImageUrl: input.coverImageUrl ?? existing.coverImageUrl,
        coverTheme: pickCoverTheme(input.subject),
        status: "PENDING_REVIEW", // Always requires re-approval after edit
        rejectionReason: undefined,
        reviewedAt: undefined,
        updatedAt: new Date().toISOString(),
      };
      setCourses((prev) => prev.map((c) => (c.id === courseId ? updated : c)));
      return { ok: true, data: updated };
    },
    [currentUser, courses]
  );

  const deleteCourse = useCallback(
    (courseId: string): ActionResult => {
      if (!currentUser || currentUser.role !== "TEACHER") {
        return { ok: false, error: "Unauthorized." };
      }
      const existing = courses.find((c) => c.id === courseId);
      if (!existing || existing.teacherId !== currentUser.id) {
        return { ok: false, error: "You can only delete your own courses." };
      }
      const courseSlotIds = new Set(slots.filter((s) => s.courseId === courseId).map((s) => s.id));
      const hasActiveBooking = bookings.some(
        (b) => b.status === "ACTIVE" && courseSlotIds.has(b.slotId)
      );
      if (hasActiveBooking) {
        return {
          ok: false,
          error: "Cannot delete a course with active bookings.",
        };
      }
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      setSlots((prev) => prev.filter((s) => s.courseId !== courseId));
      return { ok: true };
    },
    [currentUser, courses, slots, bookings]
  );

  const addSlot = useCallback(
    (courseId: string, startIso: string, endIso: string): ActionResult<TimeSlot> => {
      if (!currentUser || currentUser.role !== "TEACHER") {
        return { ok: false, error: "Only teachers can manage slots." };
      }
      const course = courses.find((c) => c.id === courseId);
      if (!course || course.teacherId !== currentUser.id) {
        return { ok: false, error: "Course not found or access denied." };
      }
      const startMs = new Date(startIso).getTime();
      const endMs = new Date(endIso).getTime();
      if (endMs <= startMs) {
        return { ok: false, error: "End time must be after start time." };
      }
      if (startMs <= Date.now()) {
        return { ok: false, error: "Slot must start in the future." };
      }
      const duplicate = slots.some(
        (s) =>
          s.courseId === courseId &&
          new Date(s.startTime).getTime() === startMs &&
          new Date(s.endTime).getTime() === endMs
      );
      if (duplicate) {
        return { ok: false, error: "This exact slot already exists." };
      }
      const newSlot: TimeSlot = {
        id: generateId("slot"),
        courseId,
        startTime: new Date(startMs).toISOString(),
        endTime: new Date(endMs).toISOString(),
        createdAt: new Date().toISOString(),
      };
      setSlots((prev) =>
        [...prev, newSlot].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )
      );
      return { ok: true, data: newSlot };
    },
    [currentUser, courses, slots]
  );

  const deleteSlot = useCallback(
    (slotId: string): ActionResult => {
      if (!currentUser || currentUser.role !== "TEACHER") {
        return { ok: false, error: "Unauthorized." };
      }
      const slot = slots.find((s) => s.id === slotId);
      if (!slot) return { ok: false, error: "Slot not found." };
      const course = courses.find((c) => c.id === slot.courseId);
      if (!course || course.teacherId !== currentUser.id) {
        return { ok: false, error: "You can only remove slots on your own courses." };
      }
      const active = bookings.some((b) => b.slotId === slotId && b.status === "ACTIVE");
      if (active) {
        return {
          ok: false,
          error: "This slot has an active booking and cannot be deleted.",
        };
      }
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
      return { ok: true };
    },
    [currentUser, slots, courses, bookings]
  );

  const bookSlot = useCallback(
    (slotId: string, notes?: string): ActionResult<Booking> => {
      if (!currentUser || currentUser.role !== "PARENT") {
        return { ok: false, error: "Only parents can book class slots." };
      }
      const slot = slots.find((s) => s.id === slotId);
      if (!slot) return { ok: false, error: "Slot not found." };
      if (new Date(slot.startTime).getTime() <= Date.now()) {
        return { ok: false, error: "This slot has already passed." };
      }
      const course = courses.find((c) => c.id === slot.courseId);
      if (!course || course.status !== "APPROVED") {
        return { ok: false, error: "This course is not available for booking." };
      }
      const teacher = users.find((u) => u.id === course.teacherId);
      if (!teacher || teacher.isBlocked || teacher.teacherProfile?.approvalStatus !== "APPROVED") {
        return { ok: false, error: "This teacher is currently unavailable." };
      }
      const alreadyBooked = bookings.some((b) => b.slotId === slotId && b.status === "ACTIVE");
      if (alreadyBooked) {
        return {
          ok: false,
          error: "This slot was just booked by someone else. Please pick another slot.",
        };
      }
      const newBooking: Booking = {
        id: generateId("bkg"),
        slotId,
        parentId: currentUser.id,
        status: "ACTIVE",
        notes: notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [newBooking, ...prev]);
      return { ok: true, data: newBooking };
    },
    [currentUser, slots, courses, users, bookings]
  );

  const cancelBooking = useCallback(
    (bookingId: string, reason?: string): ActionResult => {
      if (!currentUser) return { ok: false, error: "You must be logged in." };
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return { ok: false, error: "Booking not found." };
      if (target.status === "CANCELLED") {
        return { ok: false, error: "This booking is already cancelled." };
      }
      const isAllowed =
        currentUser.role === "ADMIN" ||
        (currentUser.role === "PARENT" && target.parentId === currentUser.id);
      if (!isAllowed) {
        return { ok: false, error: "You do not have permission to cancel this booking." };
      }
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: "CANCELLED",
                cancellationReason: reason?.trim() || "Cancelled by user",
                cancelledAt: new Date().toISOString(),
                cancelledById: currentUser.id,
              }
            : b
        )
      );
      return { ok: true };
    },
    [currentUser, bookings]
  );

  const reviewTeacher = useCallback(
    (
      userId: string,
      decision: "APPROVED" | "REJECTED",
      reason?: string
    ): ActionResult => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Admin access required." };
      }
      if (decision === "REJECTED" && (!reason || reason.trim().length < 5)) {
        return { ok: false, error: "Provide a clear rejection reason." };
      }
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId || u.role !== "TEACHER" || !u.teacherProfile) return u;
          return {
            ...u,
            teacherProfile: {
              ...u.teacherProfile,
              approvalStatus: decision,
              rejectionReason: decision === "REJECTED" ? reason?.trim() : undefined,
              reviewedAt: new Date().toISOString(),
            },
          };
        })
      );
      return { ok: true };
    },
    [currentUser]
  );

  const reviewCourse = useCallback(
    (
      courseId: string,
      decision: "APPROVED" | "REJECTED",
      reason?: string
    ): ActionResult => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Admin access required." };
      }
      if (decision === "REJECTED" && (!reason || reason.trim().length < 5)) {
        return { ok: false, error: "Provide a clear rejection reason." };
      }
      setCourses((prev) =>
        prev.map((c) => {
          if (c.id !== courseId) return c;
          return {
            ...c,
            status: decision,
            rejectionReason: decision === "REJECTED" ? reason?.trim() : undefined,
            reviewedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        })
      );
      return { ok: true };
    },
    [currentUser]
  );

  const toggleBlockUser = useCallback(
    (userId: string): ActionResult => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Admin access required." };
      }
      if (userId === currentUser.id) {
        return { ok: false, error: "You cannot block your own admin account." };
      }
      const target = users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: "User not found." };
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u))
      );
      return { ok: true };
    },
    [currentUser, users]
  );

  const resetDemoData = useCallback(() => {
    setUsers(INITIAL_USERS);
    setCourses(INITIAL_COURSES);
    setSlots(INITIAL_SLOTS);
    setBookings(INITIAL_BOOKINGS);
    setCurrentUserId(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    notify("Demo data reset to defaults.", "info");
  }, [notify]);

  const value: PortalContextValue = {
    ready,
    users,
    courses,
    slots,
    bookings,
    currentUser,
    getUserById,
    getCourseById,
    getSlotById,
    getActiveBookingForSlot,
    getApprovedCourses,
    notify,
    signup,
    verifyEmail,
    login,
    loginAsRole,
    logout,
    updateProfile,
    createCourse,
    updateCourse,
    deleteCourse,
    addSlot,
    deleteSlot,
    bookSlot,
    cancelBooking,
    reviewTeacher,
    reviewCourse,
    toggleBlockUser,
    resetDemoData,
  };

  return (
    <PortalContext.Provider value={value}>
      {children}
      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate__animated animate__fadeInRight animate__faster pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-lg transition-all"
          >
            {toast.type === "success" && (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            )}
            {toast.type === "info" && (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            )}
            <p className="flex-1 text-sm font-medium text-foreground">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-0.5 text-muted hover:bg-surface-muted hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used inside <PortalProvider>");
  }
  return ctx;
}

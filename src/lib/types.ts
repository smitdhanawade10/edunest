export type Role = "ADMIN" | "TEACHER" | "PARENT";

export type TeacherApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type CourseStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export type BookingStatus = "ACTIVE" | "CANCELLED";

export interface TeacherProfile {
  subjects?: string | null;
  experienceYears?: number | null;
  approvalStatus: TeacherApprovalStatus;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isBlocked: boolean;
  emailVerified: boolean;
  phone?: string | null;
  bio?: string | null;
  createdAt: string;
  teacherProfile?: TeacherProfile | null;
}

export interface PublicTeacher {
  id: string;
  fullName: string;
  bio?: string | null;
  isBlocked?: boolean;
  teacherProfile?: {
    subjects?: string | null;
    experienceYears?: number | null;
    approvalStatus: TeacherApprovalStatus;
  } | null;
}

export interface TimeSlot {
  id: string;
  courseId: string;
  startTime: string;
  endTime: string;
  isBooked?: boolean;
  bookedBy?: { id: string; fullName: string; email: string } | null;
}

export interface Course {
  id: string;
  teacherId: string;
  title: string;
  subject: string;
  description: string;
  priceCents: number;
  coverImageKey?: string | null;
  coverImageUrl?: string | null;
  coverTheme?: "teal" | "amber" | "indigo" | "rose" | "emerald" | "slate";
  status: CourseStatus;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  teacher?: PublicTeacher;
  openSlotCount?: number;
  slots?: TimeSlot[];
}

export interface Booking {
  id: string;
  slotId: string;
  parentId: string;
  status: BookingStatus;
  notes?: string | null;
  cancellationReason?: string | null;
  cancelledAt?: string | null;
  cancelledById?: string | null;
  createdAt: string;
  parent?: { id: string; fullName: string; email: string };
  slot?: {
    id: string;
    courseId: string;
    startTime: string;
    endTime: string;
    course?: {
      id: string;
      title: string;
      subject: string;
      priceCents: number;
      teacher?: { id: string; fullName: string; email: string };
    };
  };
}

export interface AdminStats {
  pendingTeachers: number;
  pendingCourses: number;
  totalUsers: number;
  blockedUsers: number;
  totalCourses: number;
  approvedCourses: number;
  activeBookings: number;
  totalBookings: number;
}

export const COURSE_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Computer Science",
  "History",
  "Economics",
] as const;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

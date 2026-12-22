export type Role = "ADMIN" | "TEACHER" | "PARENT";

export type TeacherApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type CourseStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export type BookingStatus = "ACTIVE" | "CANCELLED";

export interface TeacherProfile {
  subjects: string;
  experienceYears: number;
  approvalStatus: TeacherApprovalStatus;
  rejectionReason?: string;
  reviewedAt?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isBlocked: boolean;
  emailVerified: boolean;
  phone?: string;
  bio?: string;
  createdAt: string;
  teacherProfile?: TeacherProfile;
}

export interface Course {
  id: string;
  teacherId: string;
  title: string;
  subject: string;
  description: string;
  priceCents: number;
  coverImageKey?: string;
  coverImageUrl?: string; // Preview URL (presigned GET in production)
  coverTheme?: "teal" | "amber" | "indigo" | "rose" | "emerald" | "slate";
  status: CourseStatus;
  rejectionReason?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  id: string;
  courseId: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  createdAt: string;
}

export interface Booking {
  id: string;
  slotId: string;
  parentId: string;
  status: BookingStatus;
  notes?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledById?: string;
  createdAt: string;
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

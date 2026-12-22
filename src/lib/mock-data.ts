import type { Booking, Course, TimeSlot, User } from "./types";

function futureIso(daysAhead: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function pastIso(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

export const INITIAL_USERS: User[] = [
  {
    id: "usr_admin_1",
    email: "admin@edunest.local",
    fullName: "Ananya Deshmukh",
    role: "ADMIN",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 10001",
    bio: "Platform moderator ensuring high quality tutors and safe bookings for every family.",
    createdAt: pastIso(45),
  },
  {
    id: "usr_teacher_1",
    email: "priya.sharma@edunest.local",
    fullName: "Priya Sharma",
    role: "TEACHER",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 20001",
    bio: "M.Sc. Mathematics educator with 8 years of experience helping Grades 8–12 build genuine problem-solving intuition.",
    createdAt: pastIso(30),
    teacherProfile: {
      subjects: "Mathematics, Statistics",
      experienceYears: 8,
      approvalStatus: "APPROVED",
      reviewedAt: pastIso(28),
    },
  },
  {
    id: "usr_teacher_2",
    email: "rohan.kulkarni@edunest.local",
    fullName: "Rohan Kulkarni",
    role: "TEACHER",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 20002",
    bio: "B.Tech (IIT Bombay) passionate about making Physics visual and fun through everyday experiments and exam strategy.",
    createdAt: pastIso(24),
    teacherProfile: {
      subjects: "Physics, Mathematics",
      experienceYears: 6,
      approvalStatus: "APPROVED",
      reviewedAt: pastIso(22),
    },
  },
  {
    id: "usr_teacher_3",
    email: "meera.iyer@edunest.local",
    fullName: "Meera Iyer",
    role: "TEACHER",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 20003",
    bio: "Literature graduate specializing in academic writing, reading comprehension, and confident public speaking.",
    createdAt: pastIso(18),
    teacherProfile: {
      subjects: "English, Creative Writing",
      experienceYears: 5,
      approvalStatus: "APPROVED",
      reviewedAt: pastIso(16),
    },
  },
  {
    id: "usr_teacher_4",
    email: "kabir.joshi@edunest.local",
    fullName: "Kabir Joshi",
    role: "TEACHER",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 20004",
    bio: "Software engineer teaching Python, web basics, and logical thinking to middle and high school learners.",
    createdAt: pastIso(3),
    teacherProfile: {
      subjects: "Computer Science",
      experienceYears: 4,
      approvalStatus: "PENDING",
    },
  },
  {
    id: "usr_parent_1",
    email: "parent@edunest.local",
    fullName: "Neha Patil",
    role: "PARENT",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 30001",
    bio: "Parent of a Grade 10 student looking for structured weekly math and science mentoring.",
    createdAt: pastIso(20),
  },
  {
    id: "usr_parent_2",
    email: "vikram.nair@edunest.local",
    fullName: "Vikram Nair",
    role: "PARENT",
    isBlocked: false,
    emailVerified: true,
    phone: "+91 98200 30002",
    bio: "Father of two middle-schoolers interested in English writing and coding fundamentals.",
    createdAt: pastIso(12),
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: "crs_1",
    teacherId: "usr_teacher_1",
    title: "Algebra & Quadratic Mastery (Grade 9–10)",
    subject: "Mathematics",
    description:
      "Build rock-solid confidence with linear equations, polynomials, quadratic formulas, and word problems. Each live 1-on-1 session pairs intuitive visual proofs with guided board-exam practice sheets and personalized feedback.",
    priceCents: 65000,
    coverTheme: "teal",
    status: "APPROVED",
    reviewedAt: pastIso(20),
    createdAt: pastIso(25),
    updatedAt: pastIso(20),
  },
  {
    id: "crs_2",
    teacherId: "usr_teacher_2",
    title: "Visual Physics: Motion, Force & Energy",
    subject: "Physics",
    description:
      "Stop memorizing formulas and start seeing how mechanics works in real life. We walk through kinematics, Newton's laws, momentum, and energy conservation using interactive simulations and graded numerical drills.",
    priceCents: 75000,
    coverTheme: "indigo",
    status: "APPROVED",
    reviewedAt: pastIso(18),
    createdAt: pastIso(21),
    updatedAt: pastIso(18),
  },
  {
    id: "crs_3",
    teacherId: "usr_teacher_3",
    title: "Essay Writing & Confident Comprehension",
    subject: "English",
    description:
      "Master structured argumentation, persuasive essays, unseen passage analysis, and clear grammar. Ideal for Grades 7–11 students preparing for school assessments and debate clubs.",
    priceCents: 55000,
    coverTheme: "rose",
    status: "APPROVED",
    reviewedAt: pastIso(14),
    createdAt: pastIso(16),
    updatedAt: pastIso(14),
  },
  {
    id: "crs_4",
    teacherId: "usr_teacher_1",
    title: "Calculus Foundations & Derivatives Lab",
    subject: "Mathematics",
    description:
      "A calm, step-by-step introduction to limits, continuity, differentiation rules, and curve sketching for Grade 11–12 learners aiming for strong board and entrance exam scores.",
    priceCents: 90000,
    coverTheme: "emerald",
    status: "APPROVED",
    reviewedAt: pastIso(10),
    createdAt: pastIso(13),
    updatedAt: pastIso(10),
  },
  {
    id: "crs_5",
    teacherId: "usr_teacher_2",
    title: "Organic Chemistry Starter Workshop",
    subject: "Chemistry",
    description:
      "Demystify hydrocarbons, functional groups, isomerism, and reaction mechanisms with memorable visual maps and concise summary notes after every session.",
    priceCents: 80000,
    coverTheme: "amber",
    status: "PENDING_REVIEW",
    createdAt: pastIso(2),
    updatedAt: pastIso(2),
  },
  {
    id: "crs_6",
    teacherId: "usr_teacher_3",
    title: "Rapid Spoken English Crash Course",
    subject: "English",
    description:
      "Fluency drills, pronunciation tips, and everyday dialogue role-play designed to boost speaking confidence.",
    priceCents: 45000,
    coverTheme: "slate",
    status: "REJECTED",
    rejectionReason:
      "Please include a detailed session-by-session syllabus and recommended grade level before resubmitting.",
    reviewedAt: pastIso(4),
    createdAt: pastIso(6),
    updatedAt: pastIso(4),
  },
];

export const INITIAL_SLOTS: TimeSlot[] = [
  { id: "slot_1", courseId: "crs_1", startTime: futureIso(1, 17, 0), endTime: futureIso(1, 18, 0), createdAt: pastIso(10) },
  { id: "slot_2", courseId: "crs_1", startTime: futureIso(2, 18, 0), endTime: futureIso(2, 19, 0), createdAt: pastIso(10) },
  { id: "slot_3", courseId: "crs_1", startTime: futureIso(4, 10, 0), endTime: futureIso(4, 11, 0), createdAt: pastIso(10) },
  { id: "slot_4", courseId: "crs_2", startTime: futureIso(1, 19, 0), endTime: futureIso(1, 20, 0), createdAt: pastIso(9) },
  { id: "slot_5", courseId: "crs_2", startTime: futureIso(3, 17, 30), endTime: futureIso(3, 18, 30), createdAt: pastIso(9) },
  { id: "slot_6", courseId: "crs_3", startTime: futureIso(2, 16, 0), endTime: futureIso(2, 17, 0), createdAt: pastIso(8) },
  { id: "slot_7", courseId: "crs_3", startTime: futureIso(5, 11, 0), endTime: futureIso(5, 12, 0), createdAt: pastIso(8) },
  { id: "slot_8", courseId: "crs_4", startTime: futureIso(3, 19, 0), endTime: futureIso(3, 20, 0), createdAt: pastIso(6) },
  { id: "slot_9", courseId: "crs_4", startTime: futureIso(6, 10, 0), endTime: futureIso(6, 11, 0), createdAt: pastIso(6) },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "bkg_1",
    slotId: "slot_1",
    parentId: "usr_parent_1",
    status: "ACTIVE",
    notes: "Please focus on factoring word problems during the second half.",
    createdAt: pastIso(2),
  },
  {
    id: "bkg_2",
    slotId: "slot_6",
    parentId: "usr_parent_2",
    status: "ACTIVE",
    notes: "Working on persuasive essay structure for term exams.",
    createdAt: pastIso(1),
  },
];

export const DEMO_ACCOUNTS = [
  {
    role: "PARENT" as const,
    label: "Parent Demo",
    email: "parent@edunest.local",
    description: "Browse courses, book slots, manage bookings",
  },
  {
    role: "TEACHER" as const,
    label: "Teacher Demo",
    email: "priya.sharma@edunest.local",
    description: "Create/edit courses, upload covers, manage slots",
  },
  {
    role: "ADMIN" as const,
    label: "Admin Demo",
    email: "admin@edunest.local",
    description: "Approve teachers & courses, block users, cancel bookings",
  },
];

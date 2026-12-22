import { z } from "zod";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./types";

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name (at least 2 characters).").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[a-z]/, "Include at least one lowercase letter.")
    .regex(/[0-9]/, "Include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Include at least one symbol."),
  role: z.enum(["TEACHER", "PARENT"], {
    errorMap: () => ({ message: "Choose either Teacher or Parent." }),
  }),
  subjects: z.string().trim().optional(),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const verifyEmailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export const forgotPasswordRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const forgotPasswordConfirmSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit reset code."),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[a-z]/, "Include at least one lowercase letter.")
    .regex(/[0-9]/, "Include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Include at least one symbol."),
});

export const courseSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters.").max(100),
  subject: z.string().trim().min(2, "Select or enter a subject.").max(50),
  description: z
    .string()
    .trim()
    .min(20, "Add a helpful description (at least 20 characters).")
    .max(1500),
  priceInr: z.coerce
    .number()
    .finite("Enter a valid price.")
    .min(0, "Price cannot be negative.")
    .max(100000, "Price must be below ₹1,00,000."),
});

export const slotSchema = z
  .object({
    date: z.string().min(1, "Choose a date."),
    startTime: z.string().min(1, "Choose a start time."),
    endTime: z.string().min(1, "Choose an end time."),
  })
  .refine(
    (data) => {
      const start = new Date(`${data.date}T${data.startTime}`);
      const end = new Date(`${data.date}T${data.endTime}`);
      return !Number.isNaN(start.getTime()) && end > start;
    },
    { message: "End time must be after start time.", path: ["endTime"] }
  )
  .refine(
    (data) => {
      const start = new Date(`${data.date}T${data.startTime}`);
      return start.getTime() > Date.now();
    },
    { message: "Slot start time must be in the future.", path: ["startTime"] }
  );

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(80),
  phone: z.string().trim().max(20).optional(),
  bio: z.string().trim().max(500).optional(),
  subjects: z.string().trim().max(120).optional(),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
});

export const reasonSchema = z.object({
  reason: z.string().trim().min(5, "Please provide a clear reason (at least 5 characters).").max(300),
});

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return "Only JPG, PNG, or WebP images are allowed.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 2 MB or smaller.";
  }
  return null;
}

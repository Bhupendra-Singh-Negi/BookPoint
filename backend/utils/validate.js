import { z } from "zod";
export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Invalid email address");

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name must not exceed 50 characters"),

  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[!@#$%^&*(),.?":{}|<>]/,
      "Password must contain at least one special character",
    ),

  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Invalid phone number"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
});

export const profileSchema = z.object({
  department: z.string().trim().min(1, "Department is required"),

  stream: z.string().trim().min(1, "Stream is required"),

  semester: z.string().trim().min(1, "Semester is required"),

  year: z.string().trim().min(1, "Year is required"),

  rollNo: z.string().trim().min(1, "Roll number is required"),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name must not exceed 50 characters")
    .optional(),

  email: emailSchema.optional(),

  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Invalid phone number")
    .optional(),

  department: z.string().trim().min(1, "Department is required").optional(),

  stream: z.string().trim().min(1, "Stream is required").optional(),

  semester: z.string().trim().min(1, "Semester is required").optional(),

  academicYear: z
    .string()
    .trim()
    .min(1, "Academic year is required")
    .optional(),

  rollNumber: z.string().trim().min(1, "Roll number is required").optional(),
});

export const issueSchema = z.object({
  source: z.string().default("manual"),

  bookCode: z.string().trim().min(1, "Book code is required"),

  title: z.string().trim().min(1, "Book title is required"),

  userEmail: z
    .email("Invalid email address")
    .transform((email) => email.toLowerCase().trim()),

  userName: z.string().trim().min(1, "User name is required"),

  issuedOn: z.string().min(1, "Issued date is required"),

  dueDate: z.string().min(1, "Due date is required"),

  returnedOn: z.string().nullable().optional(),

  fineRate: z.number().nonnegative().default(10),

  fineInterval: z.enum(["day", "week", "month"]).default("day"),

  manualFine: z.number().nonnegative().default(0),

  fineCleared: z.boolean().default(false),

  clearedFineAmount: z.number().nonnegative().default(0),

  department: z.string().optional(),

  stream: z.string().optional(),

  year: z.string().optional(),

  semester: z.string().optional(),

  rollNumber: z.string().optional(),

  studentId: z.string().optional(),
});

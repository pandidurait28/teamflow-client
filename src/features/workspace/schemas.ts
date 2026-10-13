import { z } from "zod";

// same rules as the backend
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Workspace name is required")
    .max(100, "Workspace name must be at most 100 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "URL must be at least 2 characters")
    .max(50, "URL must be at most 50 characters")
    .regex(
      SLUG_REGEX,
      "Use lowercase letters, numbers and single hyphens. Can't start or end with a hyphen"
    ),
  timezone: z.string().min(1, "Select a timezone"),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;

export const inviteRowSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  role: z.enum(["SUPER_ADMIN", "MANAGER", "MEMBER"]),
});

export type InviteRowInput = z.infer<typeof inviteRowSchema>;
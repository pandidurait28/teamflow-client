import { z } from "zod";

export const createRoleFormSchema = z.object({
  name: z.string().trim().min(1, "Role name is required").max(100, "Role name must be at most 100 characters"),
  description: z.string().trim().max(500, "Description must be at most 500 characters").optional(),
  copyFromRoleId: z.string().optional(),
});

export type CreateRoleFormInput = z.infer<typeof createRoleFormSchema>;
import { z } from "zod";

export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(100, "Project name must be at most 100 characters"),
  description: z.string().trim().max(2000, "Description must be at most 2000 characters"),
});

export type ProjectFormInput = z.infer<typeof projectFormSchema>;

export const projectSettingsSchema = projectFormSchema.extend({
  status: z.enum(["active", "on_hold", "completed"]),
});

export type ProjectSettingsInput = z.infer<typeof projectSettingsSchema>;
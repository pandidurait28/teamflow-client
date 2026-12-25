import { z } from "zod";

const KEY_PATTERN = /^[A-Z][A-Z0-9]{1,9}$/;
const KEY_MESSAGE = "Use 2 to 10 letters or digits, starting with a letter";

const keyField = z.string().trim().toUpperCase();

export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(100, "Project name must be at most 100 characters"),
  // empty = made from the name by the server
  key: keyField.refine((v) => v === "" || KEY_PATTERN.test(v), KEY_MESSAGE),
  description: z.string().trim().max(2000, "Description must be at most 2000 characters"),
});

export type ProjectFormInput = z.infer<typeof projectFormSchema>;

export const projectSettingsSchema = projectFormSchema.extend({
  key: keyField.regex(KEY_PATTERN, KEY_MESSAGE),
  status: z.enum(["active", "on_hold", "completed"]),
});

export type ProjectSettingsInput = z.infer<typeof projectSettingsSchema>;
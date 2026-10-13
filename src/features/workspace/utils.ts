import type { WorkspaceRole } from "@/features/workspace/types";

// turn a name into a slug suggestion
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
}

// browser timezone, falls back to UTC
export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

// all iana zones the browser knows
export function getTimezones(): string[] {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["UTC"];
  }
}

// roles the caller can invite, mirrors backend canAssignRole
export function assignableRoles(callerRole: WorkspaceRole): WorkspaceRole[] {
  if (callerRole === "SUPER_ADMIN") return ["SUPER_ADMIN", "MANAGER", "MEMBER"];
  if (callerRole === "MANAGER") return ["MEMBER"];
  return [];
}

export const ROLE_LABEL: Record<WorkspaceRole, string> = {
  SUPER_ADMIN: "Super admin",
  MANAGER: "Manager",
  MEMBER: "Member",
};
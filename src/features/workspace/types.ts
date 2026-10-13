export type WorkspaceRole = "SUPER_ADMIN" | "MANAGER" | "MEMBER";

export interface WorkspaceMembership {
  workspaceId: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  timezone: string;
  ownerId: string;
  createdAt?: string;
  role: WorkspaceRole;
  joinedAt: string;
}

export interface WorkspaceSummary {
  workspaceId: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  timezone: string;
}

export interface SlugAvailableResponse {
  available: boolean;
  reason?: "TAKEN" | "RESERVED" | "INVALID";
}

export interface InviteMemberResponse {
  message: string;
  inviteId: string;
  expiresAt: string;
  emailSent: boolean;
}

export type ResendInviteResponse = InviteMemberResponse;

export interface InvitePreview {
  workspaceName: string;
  workspaceLogoUrl: string | null;
  email: string;
  role: WorkspaceRole;
  invitedByName: string;
  expiresAt: string;
}

export interface AcceptInviteResponse {
  message: string;
  workspaceId: string;
  role: WorkspaceRole;
  workspace: WorkspaceSummary;
}

export interface WorkspaceMember {
  userId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  avatarUrl?: string | null;
  role: WorkspaceRole;
  joinedAt: string;
  isOwner: boolean;
}

export interface PendingInvite {
  inviteId: string;
  email: string;
  role: WorkspaceRole;
  expiresAt: string;
  createdAt: string;
  invitedBy: { userId: string; firstName: string; lastName: string | null };
}
export interface RoleSummary {
  roleId: string;
  name: string;
}

export interface WorkspaceMembership {
  workspaceId: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  timezone: string;
  ownerId: string;
  createdAt?: string;
  role: RoleSummary;
  isOwner: boolean;
  permissions: string[];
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

export interface InviteMemberInput {
  email: string;
  roleId?: string;
}

export interface InvitePreview {
  workspaceName: string;
  workspaceLogoUrl: string | null;
  email: string;
  role: string;
  invitedByName: string;
  expiresAt: string;
}

export interface AcceptInviteResponse {
  message: string;
  workspaceId: string;
  role: RoleSummary;
  workspace: WorkspaceSummary;
}

export interface WorkspaceMember {
  userId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  avatarUrl?: string | null;
  role: RoleSummary;
  joinedAt: string;
  isOwner: boolean;
}

export interface PendingInvite {
  inviteId: string;
  email: string;
  role: RoleSummary;
  expiresAt: string;
  createdAt: string;
  invitedBy: { userId: string; firstName: string; lastName: string | null };
}

export interface MyInvite {
  inviteId: string;
  workspace: Pick<WorkspaceSummary, "workspaceId" | "name" | "slug" | "logoUrl">;
  role: RoleSummary;
  invitedByName: string;
  expiresAt: string;
  createdAt: string;
}
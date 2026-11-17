import { axiosInstance } from "@/api/axiosInstance";
import type {
  WorkspaceMembership,
  SlugAvailableResponse,
  InviteMemberResponse,
  ResendInviteResponse,
  InvitePreview,
  AcceptInviteResponse,
  WorkspaceMember,
  PendingInvite,
  InviteMemberInput,
  MyInvite,
} from "@/features/workspace/types";
import type { CreateWorkspaceInput } from "@/features/workspace/schemas";

// add workspace
export async function createWorkspace(input: CreateWorkspaceInput): Promise<WorkspaceMembership> {
  const response = await axiosInstance.post("/workspaces", input);
  return response.data;
}

// check slug
export async function checkSlug(slug: string): Promise<SlugAvailableResponse> {
  const response = await axiosInstance.get("/workspaces/slug-available", { params: { slug } });
  return response.data;
}

// get workspace
export async function getWorkspace(workspaceId: string): Promise<WorkspaceMembership> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}`);
  return response.data;
}

// update workspace
export async function updateWorkspace(
  workspaceId: string,
  input: { name?: string; logoUrl?: string | null; timezone?: string }
): Promise<WorkspaceMembership> {
  const response = await axiosInstance.patch(`/workspaces/${workspaceId}`, input);
  return response.data;
}

// invite preview (public)
export async function getInvitePreview(token: string): Promise<InvitePreview> {
  const response = await axiosInstance.get("/workspaces/invites/preview", { params: { token } });
  return response.data;
}

// accept invite
export async function acceptInvite(token: string): Promise<AcceptInviteResponse> {
  const response = await axiosInstance.post("/workspaces/invites/accept", { token });
  return response.data;
}

// list members
export async function listMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/members`);
  return response.data;
}

// remove member (also used to leave)
export async function removeMember(workspaceId: string, userId: string): Promise<void> {
  await axiosInstance.delete(`/workspaces/${workspaceId}/members/${userId}`);
}

// change member role
export async function changeMemberRole(
  workspaceId: string,
  userId: string,
  roleId: string
): Promise<unknown> {
  const response = await axiosInstance.patch(`/workspaces/${workspaceId}/members/${userId}/role`, { roleId });
  return response.data;
}

// list pending invites
export async function listInvites(workspaceId: string): Promise<PendingInvite[]> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/invites`);
  return response.data;
}

// invite member
export async function inviteMember(
  workspaceId: string,
  input: InviteMemberInput
): Promise<InviteMemberResponse> {
  const response = await axiosInstance.post(`/workspaces/${workspaceId}/invites`, input);
  return response.data;
}

// revoke invite
export async function revokeInvite(workspaceId: string, inviteId: string): Promise<void> {
  await axiosInstance.delete(`/workspaces/${workspaceId}/invites/${inviteId}`);
}

// resend invite
export async function resendInvite(workspaceId: string, inviteId: string): Promise<ResendInviteResponse> {
  const response = await axiosInstance.post(`/workspaces/${workspaceId}/invites/${inviteId}/resend`);
  return response.data;
}

// pending invites addressed to my email
export async function listMyInvites(): Promise<MyInvite[]> {
  const response = await axiosInstance.get("/workspaces/invites/mine");
  return response.data;
}

// join from that list, no token needed
export async function acceptInviteById(inviteId: string): Promise<AcceptInviteResponse> {
  const response = await axiosInstance.post(`/workspaces/invites/${inviteId}/accept`);
  return response.data;
}
import { useMutation, useQuery, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import {
  createWorkspace,
  checkSlug,
  getInvitePreview,
  acceptInvite,
  inviteMember,
  listMembers,
  listInvites,
  changeMemberRole,
  removeMember,
  revokeInvite,
  resendInvite,
  listMyInvites,
  acceptInviteById,
  updateWorkspace,
} from "@/features/workspace/workspaceApi";
import type {
  WorkspaceMembership,
  InviteMemberResponse,
  AcceptInviteResponse,
  InviteMemberInput,
  ResendInviteResponse,
} from "@/features/workspace/types";
import type { CreateWorkspaceInput } from "@/features/workspace/schemas";
import type { ApiClientError } from "@/api/axiosInstance";

// add workspace
export function useCreateWorkspace(
  options?: UseMutationOptions<WorkspaceMembership, ApiClientError, CreateWorkspaceInput>
) {
  return useMutation({ mutationFn: createWorkspace, ...options });
}

// slug check, pass a debounced slug
export function useSlugAvailability(slug: string) {
  return useQuery({
    queryKey: ["workspace", "slug-available", slug],
    queryFn: () => checkSlug(slug),
    enabled: slug.length >= 2,
    staleTime: 15_000,
    retry: false,
  });
}

// invite preview (public)
export function useInvitePreview(token: string | null) {
  return useQuery({
    queryKey: ["workspace", "invite-preview", token],
    queryFn: () => getInvitePreview(token as string),
    enabled: !!token,
    staleTime: Infinity,
    retry: false,
  });
}

// accept invite
export function useAcceptInvite(
  options?: UseMutationOptions<AcceptInviteResponse, ApiClientError, string>
) {
  return useMutation({ mutationFn: acceptInvite, ...options });
}

// invite member
export function useInviteMember(
  workspaceId: string,
  options?: UseMutationOptions<InviteMemberResponse, ApiClientError, InviteMemberInput>
) {
  return useMutation({
    mutationFn: (input: InviteMemberInput) => inviteMember(workspaceId, input),
    ...options,
  });
}

export const workspaceKeys = {
  members: (workspaceId: string) => ["workspace-members", workspaceId] as const,
  invites: (workspaceId: string) => ["workspace-invites", workspaceId] as const,
  myInvites: ["my-invites"] as const,
};

// members of a workspace
export function useMembers(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: workspaceKeys.members(workspaceId),
    queryFn: () => listMembers(workspaceId),
    enabled,
  });
}

// pending invites of a workspace
export function usePendingInvites(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: workspaceKeys.invites(workspaceId),
    queryFn: () => listInvites(workspaceId),
    enabled,
  });
}

// change member role
export function useChangeMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiClientError, { userId: string; roleId: string }>({
    mutationFn: ({ userId, roleId }) => changeMemberRole(workspaceId, userId, roleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.members(workspaceId) }),
  });
}

// remove member (also used to leave)
export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation<void, ApiClientError, string>({
    mutationFn: (userId) => removeMember(workspaceId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.members(workspaceId) }),
  });
}

// revoke invite
export function useRevokeInvite(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation<void, ApiClientError, string>({
    mutationFn: (inviteId) => revokeInvite(workspaceId, inviteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.invites(workspaceId) }),
  });
}

// resend invite
export function useResendInvite(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation<ResendInviteResponse, ApiClientError, string>({
    mutationFn: (inviteId) => resendInvite(workspaceId, inviteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.invites(workspaceId) }),
  });
}

// pending invites addressed to me
export function useMyInvites(enabled = true) {
  return useQuery({
    queryKey: workspaceKeys.myInvites,
    queryFn: listMyInvites,
    enabled,
  });
}

// join from my invites list
export function useAcceptInviteById() {
  return useMutation<AcceptInviteResponse, ApiClientError, string>({
    mutationFn: acceptInviteById,
  });
}

// update workspace name and timezone
export function useUpdateWorkspace(workspaceId: string) {
  return useMutation<WorkspaceMembership, ApiClientError, Parameters<typeof updateWorkspace>[1]>({
    mutationFn: (input) => updateWorkspace(workspaceId, input),
  });
}
import { useMutation, useQuery, type UseMutationOptions } from "@tanstack/react-query";
import {
  createWorkspace,
  checkSlug,
  getInvitePreview,
  acceptInvite,
  inviteMember,
} from "@/features/workspace/workspaceApi";
import type {
  WorkspaceMembership,
  WorkspaceRole,
  InviteMemberResponse,
  AcceptInviteResponse,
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
  options?: UseMutationOptions<
    InviteMemberResponse,
    ApiClientError,
    { email: string; role: WorkspaceRole }
  >
) {
  return useMutation({
    mutationFn: (input: { email: string; role: WorkspaceRole }) => inviteMember(workspaceId, input),
    ...options,
  });
}
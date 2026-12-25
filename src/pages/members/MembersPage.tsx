import { useState } from "react";
import { useNavigate } from "react-router";
import { ChevronDown, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Avatar } from "@/components/layout/avatar";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { InviteMemberDialog } from "@/pages/members/InviteMemberDialog";
import { removeMembership } from "@/features/auth/authSlice";
import { useRoles } from "@/features/rbac/hooks";
import { hasPermission, P } from "@/features/rbac/permissions";
import type { RoleView } from "@/features/rbac/types";
import { grantableRoles } from "@/features/rbac/utils";
import {
  useChangeMemberRole,
  useMembers,
  usePendingInvites,
  useRemoveMember,
  useResendInvite,
  useRevokeInvite,
} from "@/features/workspace/hooks";
import type { PendingInvite, WorkspaceMember } from "@/features/workspace/types";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { formatDate, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiClientError } from "@/api/axiosInstance";

type View = "members" | "invites";

const fullName = (m: WorkspaceMember) => [m.firstName, m.lastName].filter(Boolean).join(" ");

const rowActionClass =
  "rounded-md p-1 text-ink-subtle opacity-0 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-focus/50 data-[state=open]:opacity-100";

function StatePanel({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-ink-muted">{description}</p>
      {action}
    </div>
  );
}

function SkeletonRows({ widths }: { widths: string[] }) {
  return Array.from({ length: 4 }, (_, i) => (
    <tr key={i} className="h-9 border-b border-hairline">
      {widths.map((width, c) => (
        <td key={c} className="px-3">
          <Skeleton className={cn("h-3", width)} />
        </td>
      ))}
      <td />
    </tr>
  ));
}

interface RoleCellProps {
  member: WorkspaceMember;
  editable: boolean;
  roles: RoleView[];
  pending: boolean;
  onChange: (roleId: string) => void;
}

function RoleCell({ member, editable, roles, pending, onChange }: RoleCellProps) {
  if (!editable) {
    return <span className="truncate text-ink-muted">{member.role.name}</span>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={pending}
        aria-label={`Change role for ${fullName(member)}`}
        className="-ml-2 inline-flex h-7 max-w-full items-center gap-1 rounded-md px-2 text-sm text-ink-muted outline-none transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-surface-2 data-[state=open]:text-ink"
      >
        <span className="truncate">{member.role.name}</span>
        <ChevronDown className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuRadioGroup value={member.role.roleId} onValueChange={onChange}>
          {roles.map((role) => (
            <DropdownMenuRadioItem key={role.roleId} value={role.roleId}>
              {role.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MembersPage() {
  const workspace = useCurrentWorkspace();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const myUserId = useAppSelector((state) => state.auth.user?.userId);

  const [view, setView] = useState<View>("members");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toRemove, setToRemove] = useState<WorkspaceMember | null>(null);
  const [toRevoke, setToRevoke] = useState<PendingInvite | null>(null);

  const canRead = hasPermission(workspace, P.memberRead);
  const canInvite = hasPermission(workspace, P.inviteCreate);
  const canSeeInvites = hasPermission(workspace, P.inviteRead);
  const canRevoke = hasPermission(workspace, P.inviteRevoke);
  const canChangeRole = hasPermission(workspace, P.memberUpdateRole);
  const canRemove = hasPermission(workspace, P.memberRemove);

  const members = useMembers(workspace.workspaceId, canRead);
  const invites = usePendingInvites(workspace.workspaceId, canSeeInvites);
  const roles = useRoles(workspace.workspaceId, canChangeRole || canInvite || canSeeInvites);

  const assignable = grantableRoles(workspace, roles.data ?? []);
  const assignableIds = new Set(assignable.map((role) => role.roleId));

  const changeRole = useChangeMemberRole(workspace.workspaceId);
  const removeMember = useRemoveMember(workspace.workspaceId);
  const resendInvite = useResendInvite(workspace.workspaceId);
  const revokeInvite = useRevokeInvite(workspace.workspaceId);

  const removingSelf = toRemove?.userId === myUserId;

  const handleRoleChange = (member: WorkspaceMember, roleId: string) => {
    if (roleId === member.role.roleId) return;
    const next = assignable.find((role) => role.roleId === roleId);

    changeRole.mutate(
      { userId: member.userId, roleId },
      {
        onSuccess: () => toast.success(`${member.firstName} is now ${next?.name ?? "updated"}`),
        onError: (err: ApiClientError) => {
          toast.error("Couldn't change the role", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  const confirmRemove = () => {
    if (!toRemove) return;
    const target = toRemove;

    removeMember.mutate(target.userId, {
      onSuccess: () => {
        setToRemove(null);
        if (target.userId === myUserId) {
          dispatch(removeMembership(workspace.workspaceId));
          toast.success(`You left ${workspace.name}`);
          navigate("/dashboard", { replace: true });
        } else {
          toast.success(`${target.firstName} removed from ${workspace.name}`);
        }
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't remove member", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  const handleResend = (invite: PendingInvite) => {
    resendInvite.mutate(invite.inviteId, {
      onSuccess: (result) => {
        if (result.emailSent) {
          toast.success(`Invitation resent to ${invite.email}`);
        } else {
          toast.warning("The email didn't send", { description: "Check the mail settings and try again." });
        }
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't resend the invitation", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  const confirmRevoke = () => {
    if (!toRevoke) return;
    const target = toRevoke;

    revokeInvite.mutate(target.inviteId, {
      onSuccess: () => {
        setToRevoke(null);
        toast.success(`Invitation for ${target.email} revoked`);
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't revoke the invitation", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  const inviteButton = canInvite && (
    <Button onClick={() => setInviteOpen(true)}>
      <Plus className="size-4" strokeWidth={1.5} />
      Invite people
    </Button>
  );

  const tabs: { id: View; label: string; count?: number }[] = [
    { id: "members", label: "Members" },
    ...(canSeeInvites ? [{ id: "invites" as const, label: "Pending invites", count: invites.data?.length }] : []),
  ];

  return (
    <>
      <PageHeader title="Members" count={members.data?.length} actions={inviteButton} />

      {canSeeInvites && (
        <div className="flex h-10 items-center gap-1 border-b border-hairline px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={view === tab.id}
              onClick={() => setView(tab.id)}
              className={cn(
                "h-7 rounded-md px-2.5 text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                view === tab.id ? "bg-surface-2 font-medium text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-xs tabular-nums text-ink-subtle">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {view === "members" ? (
        !canRead ? (
          <StatePanel
            title="You don't have access to the member list"
            description="Ask a workspace admin to update your role."
          />
        ) : members.isError ? (
          <StatePanel
            title="Couldn't load members"
            description="Check your connection and try again."
            action={
              <Button className="mt-4" variant="outline" onClick={() => members.refetch()}>
                Try again
              </Button>
            }
          />
        ) : (
          <div className="relative overflow-x-auto px-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="h-8 border-b border-hairline text-left text-xs font-medium text-ink-muted">
                  <th className="px-3 font-medium">Name</th>
                  <th className="px-3 font-medium">Email</th>
                  <th className="w-44 px-3 font-medium">Role</th>
                  <th className="w-28 px-3 font-medium">Joined</th>
                  <th className="w-10 px-2" />
                </tr>
              </thead>
              <tbody>
                {members.isPending ? (
                  <SkeletonRows widths={["w-36", "w-44", "w-16", "w-14"]} />
                ) : (
                  members.data.map((member) => {
                    const self = member.userId === myUserId;
                    const manageable = !member.isOwner && assignableIds.has(member.role.roleId);
                    const editable = canChangeRole && !self && manageable;
                    const canRemoveThis = canRemove && !self && manageable;
                    const hasAction = canRemoveThis || (self && !member.isOwner);

                    return (
                      <tr
                        key={member.userId}
                        className="group h-9 border-b border-hairline transition-colors duration-150 hover:bg-surface-2"
                      >
                        <td className="px-3">
                          <div className="flex items-center gap-2">
                            <Avatar name={fullName(member)} src={member.avatarUrl} className="size-5" />
                            <span className="truncate font-medium text-ink">{fullName(member)}</span>
                            {self && <span className="text-xs text-ink-subtle">You</span>}
                            {member.isOwner && <span className="text-xs text-ink-subtle">Owner</span>}
                          </div>
                        </td>
                        <td className="px-3 text-ink-muted">{member.email}</td>
                        <td className="px-3">
                          <RoleCell
                            member={member}
                            editable={editable}
                            roles={assignable}
                            pending={changeRole.isPending && changeRole.variables?.userId === member.userId}
                            onChange={(roleId) => handleRoleChange(member, roleId)}
                          />
                        </td>
                        <td className="px-3 tabular-nums text-ink-muted">{formatDate(member.joinedAt)}</td>
                        <td className="px-2">
                          {hasAction && (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                aria-label={`Actions for ${fullName(member)}`}
                                className={rowActionClass}
                              >
                                <MoreHorizontal className="size-4" strokeWidth={1.5} />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onSelect={() => setToRemove(member)}>
                                  {self ? "Leave workspace" : "Remove from workspace"}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )
      ) : invites.isError ? (
        <StatePanel
          title="Couldn't load invitations"
          description="Check your connection and try again."
          action={
            <Button className="mt-4" variant="outline" onClick={() => invites.refetch()}>
              Try again
            </Button>
          }
        />
      ) : !invites.isPending && invites.data.length === 0 ? (
        <StatePanel
          title="No pending invitations"
          description="People you invite show up here until they accept."
          action={
            canInvite && (
              <Button className="mt-4" variant="outline" onClick={() => setInviteOpen(true)}>
                Invite people
              </Button>
            )
          }
        />
      ) : (
        <div className="relative overflow-x-auto px-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs font-medium text-ink-muted">
                <th className="px-3 font-medium">Email</th>
                <th className="w-44 px-3 font-medium">Role</th>
                <th className="w-28 px-3 font-medium">Invited</th>
                <th className="w-28 px-3 font-medium">Expires</th>
                <th className="w-10 px-2" />
              </tr>
            </thead>
            <tbody>
              {invites.isPending ? (
                <SkeletonRows widths={["w-48", "w-16", "w-14", "w-14"]} />
              ) : (
                invites.data.map((invite) => {
                  const manageable = assignableIds.has(invite.role.roleId);
                  const showResend = canInvite && manageable;
                  const showRevoke = canRevoke && manageable;

                  return (
                    <tr
                      key={invite.inviteId}
                      className="group h-9 border-b border-hairline transition-colors duration-150 hover:bg-surface-2"
                    >
                      <td className="px-3 font-medium text-ink">{invite.email}</td>
                      <td className="px-3 text-ink-muted">{invite.role.name}</td>
                      <td className="px-3 text-ink-muted">{formatRelative(invite.createdAt)}</td>
                      <td className="px-3 tabular-nums text-ink-muted">{formatDate(invite.expiresAt)}</td>
                      <td className="px-2">
                        {(showResend || showRevoke) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger aria-label={`Actions for ${invite.email}`} className={rowActionClass}>
                              <MoreHorizontal className="size-4" strokeWidth={1.5} />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              {showResend && (
                                <DropdownMenuItem onSelect={() => handleResend(invite)}>
                                  Resend invitation
                                </DropdownMenuItem>
                              )}
                              {showRevoke && (
                                <DropdownMenuItem onSelect={() => setToRevoke(invite)}>
                                  Revoke invitation
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} workspace={workspace} />

      <ConfirmDialog
        open={!!toRemove}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={removingSelf ? `Leave "${workspace.name}"?` : `Remove ${toRemove ? fullName(toRemove) : ""}?`}
        description={
          removingSelf
            ? "You will lose access to its projects. You need a new invitation to rejoin."
            : `They will lose access to "${workspace.name}" and its projects.`
        }
        confirmLabel={removingSelf ? "Leave workspace" : "Remove member"}
        loading={removeMember.isPending}
        onConfirm={confirmRemove}
      />

      <ConfirmDialog
        open={!!toRevoke}
        onOpenChange={(open) => !open && setToRevoke(null)}
        title={`Revoke invitation for ${toRevoke?.email ?? ""}?`}
        description="The link in their email stops working. You can invite them again later."
        confirmLabel="Revoke invitation"
        loading={revokeInvite.isPending}
        onConfirm={confirmRevoke}
      />
    </>
  );
}
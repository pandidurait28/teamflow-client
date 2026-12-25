import { useState } from "react";
import { useNavigate } from "react-router";
import { MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import { Avatar } from "@/components/layout/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { AddProjectMemberDialog } from "@/pages/projects/AddProjectMemberDialog";
import { useProjectMembers, useRemoveProjectMember } from "@/features/project/hooks";
import type { ProjectMember } from "@/features/project/types";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { formatDate } from "@/lib/format";
import type { ApiClientError } from "@/api/axiosInstance";

const fullName = (m: ProjectMember) => [m.firstName, m.lastName].filter(Boolean).join(" ");

export function ProjectMembersPage() {
  const project = useCurrentProject();
  const workspace = useCurrentWorkspace();
  const navigate = useNavigate();
  const myUserId = useAppSelector((state) => state.auth.user?.userId);

  const [addOpen, setAddOpen] = useState(false);
  const [toRemove, setToRemove] = useState<ProjectMember | null>(null);

  const canAdd = hasPermission(workspace, P.projectMemberAdd);
  const canRemove = hasPermission(workspace, P.projectMemberRemove);
  const { data: members, isPending, isError, refetch } = useProjectMembers(
    workspace.workspaceId,
    project.projectId
  );
  const removeMutation = useRemoveProjectMember(workspace.workspaceId, project.projectId);

  const isSelf = toRemove?.userId === myUserId;

  const confirmRemove = () => {
    if (!toRemove) return;
    const target = toRemove;

    removeMutation.mutate(target.userId, {
      onSuccess: () => {
        setToRemove(null);
        if (target.userId === myUserId) {
          // left the project, it is no longer visible to members
          toast.success(`You left ${project.name}`);
          navigate(`/w/${workspace.slug}/projects`, { replace: true });
        } else {
          toast.success(`${target.firstName} removed from ${project.name}`);
        }
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't remove member", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <>
      <div className="flex h-10 items-center justify-between border-b border-hairline px-6">
        <span className="text-sm text-ink-muted">
          <span className="tabular-nums">{members?.length ?? project.memberCount}</span>{" "}
          {(members?.length ?? project.memberCount) === 1 ? "member" : "members"}
        </span>
        {canAdd && (
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="size-4" strokeWidth={1.5} />
            Add member
          </Button>
        )}
      </div>

      {isError ? (
        <div className="flex flex-col items-center py-16 text-center">
          <h3 className="text-sm font-medium text-ink">Couldn't load members</h3>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">Check your connection and try again.</p>
          <Button className="mt-4" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="relative overflow-x-auto px-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs font-medium text-ink-muted">
                <th className="px-3 font-medium">Name</th>
                <th className="px-3 font-medium">Email</th>
                <th className="w-36 px-3 font-medium">Workspace role</th>
                <th className="w-28 px-3 font-medium">Joined</th>
                <th className="w-10 px-2" />
              </tr>
            </thead>
            <tbody>
              {isPending
                ? Array.from({ length: 4 }, (_, i) => (
                    <tr key={i} className="h-9 border-b border-hairline">
                      <td className="px-3"><Skeleton className="h-3 w-36" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-44" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-16" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-14" /></td>
                      <td />
                    </tr>
                  ))
                : members.map((member) => {
                    const self = member.userId === myUserId;
                    const hasAction = canRemove || self;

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
                            {member.isCreator && <span className="text-xs text-ink-subtle">Creator</span>}
                          </div>
                        </td>
                        <td className="px-3 text-ink-muted">{member.email}</td>
                        <td className="px-3 text-ink-muted">{member.workspaceRole?.name ?? "No longer in workspace"}</td>
                        <td className="px-3 tabular-nums text-ink-muted">{formatDate(member.joinedAt)}</td>
                        <td className="px-2">
                          {hasAction && (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                aria-label={`Actions for ${fullName(member)}`}
                                className="rounded-md p-1 text-ink-subtle opacity-0 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-focus/50 data-[state=open]:opacity-100"
                              >
                                <MoreHorizontal className="size-4" strokeWidth={1.5} />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onSelect={() => setToRemove(member)}>
                                  {self ? "Leave project" : "Remove from project"}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}

      <AddProjectMemberDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        project={project}
        existing={members ?? []}
      />

      <ConfirmDialog
        open={!!toRemove}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={isSelf ? `Leave "${project.name}"?` : `Remove ${toRemove ? fullName(toRemove) : ""}?`}
        description={
          isSelf
            ? "You will lose access to this project and your tasks in it become unassigned."
            : `They will lose access to "${project.name}" and their tasks in it become unassigned.`
        }
        confirmLabel={isSelf ? "Leave project" : "Remove member"}
        loading={removeMutation.isPending}
        onConfirm={confirmRemove}
      />
    </>
  );
}
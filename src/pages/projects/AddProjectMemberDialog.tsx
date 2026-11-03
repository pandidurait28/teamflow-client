import { useState } from "react";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAddProjectMember, useWorkspaceMembers } from "@/features/project/hooks";
import type { ProjectDetail, ProjectMember } from "@/features/project/types";
import type { ApiClientError } from "@/api/axiosInstance";

interface AddProjectMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDetail;
  // people already in the project
  existing: ProjectMember[];
}

function AddMemberForm({ project, existing, onClose }: Omit<AddProjectMemberDialogProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  const [userId, setUserId] = useState("");
  const { data: workspaceMembers, isPending, isError } = useWorkspaceMembers(project.workspaceId);
  const addMutation = useAddProjectMember(project.workspaceId, project.projectId);

  const inProject = new Set(existing.map((m) => m.userId));
  const candidates = (workspaceMembers ?? []).filter((m) => !inProject.has(m.userId));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    addMutation.mutate(userId, {
      onSuccess: (member) => {
        toast.success(`${member.firstName} added to ${project.name}`);
        onClose();
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't add member", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
      {isError ? (
        <p className="text-sm text-danger">Couldn't load workspace members. Close this and try again.</p>
      ) : !isPending && candidates.length === 0 ? (
        <p className="text-sm text-ink-muted">Everyone in this workspace is already in the project.</p>
      ) : (
        <SelectField
          label="Member"
          required
          value={userId}
          disabled={isPending}
          onChange={(e) => setUserId(e.target.value)}
        >
          <option value="">{isPending ? "Loading members" : "Select a member"}</option>
          {candidates.map((m) => (
            <option key={m.userId} value={m.userId}>
              {[m.firstName, m.lastName].filter(Boolean).join(" ")} ({m.email})
            </option>
          ))}
        </SelectField>
      )}

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={addMutation.isPending} disabled={!userId}>
          Add member
        </Button>
      </div>
    </form>
  );
}

export function AddProjectMemberDialog({ open, onOpenChange, project, existing }: AddProjectMemberDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Add member</DialogTitle>
        <DialogDescription>Only people already in this workspace can be added.</DialogDescription>
        <AddMemberForm project={project} existing={existing} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
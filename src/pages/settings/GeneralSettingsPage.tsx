import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/hooks";
import { SelectField } from "@/components/fields/selectfield";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { updateMembership } from "@/features/auth/authSlice";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useUpdateWorkspace } from "@/features/workspace/hooks";
import { updateWorkspaceFormSchema, type UpdateWorkspaceFormInput } from "@/features/workspace/schemas";
import { getTimezones } from "@/features/workspace/utils";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import type { ApiClientError } from "@/api/axiosInstance";

export function GeneralSettingsPage() {
  const workspace = useCurrentWorkspace();
  const dispatch = useAppDispatch();
  const canUpdate = hasPermission(workspace, P.workspaceUpdate);
  const updateMutation = useUpdateWorkspace(workspace.workspaceId);

  const timezones = useMemo(() => {
    const list = getTimezones();
    return list.includes(workspace.timezone) ? list : [workspace.timezone, ...list];
  }, [workspace.timezone]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateWorkspaceFormInput>({
    resolver: zodResolver(updateWorkspaceFormSchema),
    mode: "onBlur",
    defaultValues: { name: workspace.name, timezone: workspace.timezone },
  });

  const onSubmit = (data: UpdateWorkspaceFormInput) => {
    updateMutation.mutate(data, {
      onSuccess: (updated) => {
        dispatch(updateMembership(updated));
        reset({ name: updated.name, timezone: updated.timezone });
        toast.success("Workspace updated");
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't update the workspace", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <div className="p-6">
      <form className="flex max-w-lg flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {!canUpdate && <p className="text-xs text-ink-subtle">You can view these settings but not change them.</p>}

        <TextField
          label="Workspace name"
          required
          disabled={!canUpdate}
          error={errors.name?.message}
          {...register("name")}
        />

        <div className="flex flex-col gap-1.5">
          <TextField label="Workspace URL" name="slug" value={`/w/${workspace.slug}`} readOnly disabled />
          <p className="text-xs text-ink-subtle">The workspace URL can't be changed.</p>
        </div>

        <SelectField
          label="Timezone"
          required
          disabled={!canUpdate}
          error={errors.timezone?.message}
          {...register("timezone")}
        >
          {timezones.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </SelectField>

        {canUpdate && (
          <div className="mt-2 flex justify-end gap-2">
            {isDirty && (
              <Button type="button" variant="ghost" onClick={() => reset()}>
                Discard
              </Button>
            )}
            <Button type="submit" disabled={!isDirty} loading={updateMutation.isPending}>
              Save changes
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
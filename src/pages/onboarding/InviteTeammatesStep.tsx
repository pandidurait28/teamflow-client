import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRoles } from "@/features/rbac/hooks";
import { grantableRoles } from "@/features/rbac/utils";
import type { RoleView } from "@/features/rbac/types";
import { useInviteMember } from "@/features/workspace/hooks";
import { inviteRowSchema } from "@/features/workspace/schemas";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

type Row = { email: string; roleId: string };
type FormValues = { invites: Row[] };

const MAX_ROWS = 10;

interface InviteTeammatesStepProps {
    workspace: WorkspaceMembership;
    onDone: () => void;
}

export function InviteTeammatesStep({ workspace, onDone }: InviteTeammatesStepProps) {
    const { data: roles, isPending, isError } = useRoles(workspace.workspaceId);

    if (isPending) {
        return (
            <div className="mt-6 flex justify-center">
                <Spinner />
            </div>
        );
    }

    const options = grantableRoles(workspace, roles ?? []);

    if (isError || options.length === 0) {
        return (
            <div className="mt-6 flex flex-col gap-4">
                <p className="text-sm text-ink-muted">
                    {isError
                        ? "Couldn't load roles. You can invite teammates later."
                        : "You don't have permission to invite teammates."}
                </p>
                <Button type="button" variant="ghost" size="lg" className="w-full" onClick={onDone}>
                    Skip for now
                </Button>
            </div>
        );
    }

    return <InviteForm workspace={workspace} roles={options} onDone={onDone} />;
}

interface InviteFormProps extends InviteTeammatesStepProps {
    roles: RoleView[];
}

function InviteForm({ workspace, roles, onDone }: InviteFormProps) {
    const defaultRoleId = (roles.find((role) => role.isDefault) ?? roles[0]).roleId;
    const emptyRow = (): Row => ({ email: "", roleId: defaultRoleId });
    const inviteMutation = useInviteMember(workspace.workspaceId);

    const [sending, setSending] = useState(false);
    // server errors per email, shown on the matching row
    const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

    const {
        register,
        control,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: { invites: [emptyRow(), emptyRow(), emptyRow()] },
    });

    const { fields, append, remove, replace } = useFieldArray({ control, name: "invites" });
    const values = useWatch({ control, name: "invites" });

    const onSubmit = async ({ invites }: FormValues) => {
        setServerErrors({});

        // skip blank rows
        const filled = invites
            .map((row, index) => ({ ...row, index }))
            .filter((row) => row.email.trim() !== "");

        if (filled.length === 0) {
            setError("invites.0.email", { message: "Enter at least one email address" });
            return;
        }

        // check each row locally first
        const seen = new Set<string>();
        const valid: Row[] = [];
        let hasLocalError = false;

        for (const row of filled) {
            const parsed = inviteRowSchema.safeParse({ email: row.email, roleId: row.roleId });
            if (!parsed.success) {
                setError(`invites.${row.index}.email`, { message: "Invalid email address" });
                hasLocalError = true;
                continue;
            }
            if (seen.has(parsed.data.email)) {
                setError(`invites.${row.index}.email`, { message: "Already added above" });
                hasLocalError = true;
                continue;
            }
            seen.add(parsed.data.email);
            valid.push(parsed.data);
        }
        if (hasLocalError) return;

        // send all, collect results
        setSending(true);
        const results = await Promise.allSettled(valid.map((row) => inviteMutation.mutateAsync(row)));
        setSending(false);

        const failedRows: Row[] = [];
        const failedMessages: Record<string, string> = {};
        let emailNotSent = 0;

        results.forEach((result, i) => {
            if (result.status === "fulfilled") {
                if (!result.value.emailSent) emailNotSent += 1;
                return;
            }
            failedRows.push(valid[i]);
            failedMessages[valid[i].email] =
                (result.reason as ApiClientError)?.message || "Couldn't send this invite. Try again.";
        });

        const sent = valid.length - failedRows.length;
        if (sent > 0) {
            toast.success(sent === 1 ? "1 invite sent" : `${sent} invites sent`);
        }
        if (emailNotSent > 0) {
            toast.warning("Some emails didn't send", {
                description: "The invites exist. Resend them from Settings.",
            });
        }

        // all done
        if (failedRows.length === 0) {
            onDone();
            return;
        }

        // keep only failed rows so a retry never re-sends the others
        replace(failedRows);
        setServerErrors(failedMessages);
    };

    return (
        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="flex flex-col gap-3">
                {fields.map((field, i) => {
                    const email = (values?.[i]?.email ?? "").trim().toLowerCase();
                    const rowError = errors.invites?.[i]?.email?.message ?? serverErrors[email];

                    return (
                        <div
                            key={field.id}
                            className="grid grid-cols-[minmax(0,1fr)_9rem_auto] items-start gap-2"
                        >
                            <TextField
                                type="email"
                                placeholder="priya.nair@northwind.com"
                                autoComplete="off"
                                autoFocus={i === 0}
                                aria-label={`Teammate ${i + 1} email`}
                                error={rowError}
                                {...register(`invites.${i}.email`)}
                            />
                            <SelectField aria-label={`Teammate ${i + 1} role`} {...register(`invites.${i}.roleId`)}>
                                {roles.map((role) => (
                                    <option key={role.roleId} value={role.roleId}>
                                        {role.name}
                                    </option>
                                ))}
                            </SelectField>
                            {fields.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-lg"
                                    aria-label={`Remove teammate ${i + 1}`}
                                    title="Remove"
                                    onClick={() => remove(i)}
                                >
                                    <X className="size-4 text-ink-muted" strokeWidth={1.5} />
                                </Button>
                            )}
                        </div>
                    );
                })}
            </div>

            {fields.length < MAX_ROWS && (
                <Button
                    type="button"
                    variant="ghost"
                    className="self-start"
                    onClick={() => append(emptyRow())}
                >
                    <Plus className="size-4" strokeWidth={1.5} />
                    Add another
                </Button>
            )}

            <div className="flex flex-col gap-2">
                <Button type="submit" size="lg" loading={sending} className="w-full">
                    Send invites
                </Button>
                <Button type="button" variant="ghost" size="lg" className="w-full" onClick={onDone}>
                    Skip for now
                </Button>
            </div>
        </form>
    );
}
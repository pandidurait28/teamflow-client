import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateLabel, useDeleteLabel, useLabels } from "@/features/project/hooks";
import { LABEL_COLORS } from "@/features/project/utils";
import type { ApiClientError } from "@/api/axiosInstance";

interface LabelsSectionProps {
  workspaceId: string;
  projectId: string;
}

// labels of a project, used to tag tasks
export function LabelsSection({ workspaceId, projectId }: LabelsSectionProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(LABEL_COLORS[0]);
  const [error, setError] = useState<string | undefined>();

  const { data: labels, isPending, isError } = useLabels(workspaceId, projectId);
  const createMutation = useCreateLabel(workspaceId, projectId);
  const deleteMutation = useDeleteLabel(workspaceId, projectId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim();
    if (!value) return setError("Label name is required");
    setError(undefined);

    createMutation.mutate(
      { name: value, color },
      {
        onSuccess: () => setName(""),
        onError: (err: ApiClientError) => {
          if (err.code === "LABEL_NAME_TAKEN") return setError("A label with this name already exists.");
          toast.error("Couldn't create label", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  const remove = (labelId: string, labelName: string) => {
    deleteMutation.mutate(labelId, {
      onSuccess: () => toast.success(`Deleted label ${labelName}`),
      onError: (err: ApiClientError) =>
        toast.error("Couldn't delete label", {
          description: err.message || "Check your connection and try again.",
        }),
    });
  };

  return (
    <section className="mt-6 border-t border-hairline pt-6">
      <h2 className="text-sm font-medium text-ink">Labels</h2>
      <p className="mt-0.5 text-xs text-ink-muted">Tag tasks with labels to group and spot them on the board.</p>

      <div className="mt-4 max-w-lg">
        {isError ? (
          <p className="text-sm text-danger">Couldn't load labels. Reload the page to try again.</p>
        ) : isPending ? (
          <Skeleton className="h-3 w-40" />
        ) : labels.length === 0 ? (
          <p className="text-sm text-ink-muted">No labels yet.</p>
        ) : (
          <ul className="divide-y divide-hairline border-y border-hairline">
            {labels.map((label) => (
              <li key={label.labelId} className="flex h-9 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full bg-ink-subtle"
                  style={{ backgroundColor: label.color }}
                />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{label.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete label ${label.name}`}
                  title="Delete label"
                  onClick={() => remove(label.labelId, label.name)}
                >
                  <Trash2 className="size-4 text-ink-muted" strokeWidth={1.5} />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={submit} className="mt-4 flex flex-col gap-3" noValidate>
          <TextField
            label="New label"
            placeholder="Bug"
            autoComplete="off"
            maxLength={50}
            value={name}
            error={error}
            onChange={(e) => setName(e.target.value)}
          />
          <div role="radiogroup" aria-label="Label color" className="flex items-center gap-2">
            {LABEL_COLORS.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={color === value}
                aria-label={`Color ${value}`}
                onClick={() => setColor(value)}
                className={cn(
                  "size-5 rounded-full outline-none transition-shadow duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                  color === value && "ring-2 ring-ink ring-offset-2 ring-offset-surface-1"
                )}
                style={{ backgroundColor: value }}
              />
            ))}
          </div>
          <div>
            <Button type="submit" variant="outline" loading={createMutation.isPending}>
              Add label
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
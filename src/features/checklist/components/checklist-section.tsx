import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { InlineText } from "@/components/ui/inline-text";
import { Input } from "@/components/ui/input";
import {
  useChecklists,
  useCreateChecklist,
  useCreateItem,
  useDeleteChecklist,
  useDeleteItem,
  useRenameChecklist,
  useUpdateItem,
} from "@/features/checklist/hooks";
import type { Checklist } from "@/features/checklist/types";
import type { TaskRef } from "@/features/task/taskApi";
import { toastError } from "@/lib/toast-error";

// "Add item", Enter adds and stays open, Esc closes
function AddItem({ taskRef, checklistId }: { taskRef: TaskRef; checklistId: string }) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const createMutation = useCreateItem(taskRef);

  const close = () => {
    setOpen(false);
    setContent("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = content.trim();
    if (!value) return close();
    setContent("");
    createMutation.mutate(
      { checklistId, content: value },
      {
        onError: (err) => {
          // give the text back instead of losing it
          setContent((current) => current || value);
          toastError("Couldn't add the item")(err);
        },
      }
    );
  };

  if (!open) {
    return (
      <Button type="button" size="sm" variant="ghost" className="-ml-2 self-start text-ink-muted" onClick={() => setOpen(true)}>
        <Plus strokeWidth={1.5} />
        Add item
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <Input
        autoFocus
        size="sm"
        aria-label="New item"
        placeholder="New item"
        value={content}
        maxLength={300}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && close()}
        onBlur={() => !content.trim() && close()}
      />
      <p className="text-xs text-ink-subtle">Enter to add, Esc to cancel</p>
    </form>
  );
}

function ChecklistCard({ taskRef, checklist, canEdit }: { taskRef: TaskRef; checklist: Checklist; canEdit: boolean }) {
  const { checklistId, items } = checklist;
  const [deleteOpen, setDeleteOpen] = useState(false);
  const renameMutation = useRenameChecklist(taskRef);
  const deleteMutation = useDeleteChecklist(taskRef);
  const updateItem = useUpdateItem(taskRef);
  const deleteItem = useDeleteItem(taskRef);

  const done = items.filter((i) => i.isDone).length;
  const percent = items.length === 0 ? 0 : Math.round((done / items.length) * 100);

  return (
    <div className="group/list flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <InlineText
            label="Checklist title"
            value={checklist.title}
            maxLength={100}
            disabled={!canEdit}
            className="-ml-2 text-sm text-ink"
            onSave={(title) =>
              renameMutation.mutate({ checklistId, title }, { onError: toastError("Couldn't rename the checklist") })
            }
          />
        </div>
        {items.length > 0 && (
          <>
            <div
              role="progressbar"
              aria-label={`${checklist.title} progress`}
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1 w-24 overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-200 ease-out-expo motion-reduce:transition-none",
                  percent === 100 ? "bg-success" : "bg-primary"
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-ink-subtle">
              {done}/{items.length}
            </span>
          </>
        )}
        {canEdit && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Delete checklist ${checklist.title}`}
            title="Delete checklist"
            onClick={() =>
              // nothing to lose when it is empty
              items.length === 0
                ? deleteMutation.mutate(checklistId, { onError: toastError("Couldn't delete the checklist") })
                : setDeleteOpen(true)
            }
          >
            <Trash2 className="size-4 text-ink-muted" strokeWidth={1.5} />
          </Button>
        )}
      </div>

      {items.length > 0 && (
        // checkboxes line up with the title
        <ul className="-ml-2 flex flex-col">
          {items.map((item) => (
            <li
              key={item.checklistItemId}
              className="group/item flex items-start gap-1 rounded-md transition-colors duration-150 hover:bg-surface-2"
            >
              {/* first line of the text and the box share a center */}
              <span className="flex h-8 items-center pl-2">
                <Checkbox
                  aria-label={item.content}
                  checked={item.isDone}
                  disabled={!canEdit}
                  onCheckedChange={(checked) =>
                    updateItem.mutate(
                      { checklistId, itemId: item.checklistItemId, isDone: checked === true },
                      { onError: toastError("Couldn't update the item") }
                    )
                  }
                />
              </span>
              <div className="min-w-0 flex-1">
                <InlineText
                  label="Item text"
                  value={item.content}
                  maxLength={300}
                  disabled={!canEdit}
                  className={cn("text-sm", item.isDone ? "text-ink-subtle line-through" : "text-ink")}
                  onSave={(content) =>
                    updateItem.mutate(
                      { checklistId, itemId: item.checklistItemId, content },
                      { onError: toastError("Couldn't update the item") }
                    )
                  }
                />
              </div>
              {canEdit && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete item ${item.content}`}
                  title="Delete item"
                  className="mt-0.5 mr-0.5 opacity-0 transition-opacity group-hover/item:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                  onClick={() =>
                    deleteItem.mutate(
                      { checklistId, itemId: item.checklistItemId },
                      { onError: toastError("Couldn't delete the item") }
                    )
                  }
                >
                  <X className="size-4 text-ink-muted" strokeWidth={1.5} />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canEdit && <AddItem taskRef={taskRef} checklistId={checklistId} />}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${checklist.title}"?`}
        description={`This deletes the checklist and its ${items.length === 1 ? "item" : `${items.length} items`}. This can't be undone.`}
        confirmLabel="Delete checklist"
        loading={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(checklistId, { onError: toastError("Couldn't delete the checklist") })
        }
      />
    </div>
  );
}

// checklists of a task
export function ChecklistSection({ taskRef, canEdit }: { taskRef: TaskRef; canEdit: boolean }) {
  const { data: checklists, isError, refetch } = useChecklists(taskRef);
  const createMutation = useCreateChecklist(taskRef);

  // nothing to see and nothing to do
  if (!canEdit && checklists?.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex h-7 items-center justify-between">
        <h3 className="text-sm font-medium text-ink">Checklists</h3>
        {canEdit && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="-mr-2.5 text-ink-muted"
            loading={createMutation.isPending}
            onClick={() => createMutation.mutate("Checklist", { onError: toastError("Couldn't add a checklist") })}
          >
            <Plus strokeWidth={1.5} />
            Add checklist
          </Button>
        )}
      </div>

      {isError ? (
        <div className="flex items-center gap-3">
          <p className="text-sm text-ink-muted">Couldn't load checklists.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : checklists?.length === 0 ? (
        <p className="text-xs text-ink-muted">Break the task into steps you can tick off.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {checklists?.map((checklist) => (
            <ChecklistCard key={checklist.checklistId} taskRef={taskRef} checklist={checklist} canEdit={canEdit} />
          ))}
        </div>
      )}
    </section>
  );
}

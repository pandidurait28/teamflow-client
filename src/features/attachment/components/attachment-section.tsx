import { useRef, useState } from "react";
import { File as FileIcon, Link2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAddLink, useAttachments, useDeleteAttachment, useUploadFile } from "@/features/attachment/hooks";
import type { TaskAttachment } from "@/features/attachment/types";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import type { TaskRef } from "@/features/task/taskApi";
import { fullName } from "@/features/task/utils";
import { formatFileSize, formatRelative } from "@/lib/format";
import { toastError } from "@/lib/toast-error";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// "figma.com/file/1" works too
function normalizeUrl(value: string): string | null {
  const text = value.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function LinkForm({ taskRef, onClose }: { taskRef: TaskRef; onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();
  const addMutation = useAddLink(taskRef);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = normalizeUrl(url);
    if (!value) return setError("Enter a web link, like https://figma.com/file/123");
    setError(undefined);
    addMutation.mutate(
      { url: value, name: name.trim() || undefined },
      { onSuccess: onClose, onError: toastError("Couldn't add the link") }
    );
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 rounded-md border border-hairline p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="Link"
          required
          autoFocus
          autoComplete="off"
          placeholder="https://"
          value={url}
          error={error}
          onChange={(e) => setUrl(e.target.value)}
        />
        <TextField
          label="Name"
          autoComplete="off"
          placeholder="Billing mockups"
          maxLength={255}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={addMutation.isPending}>
          Add link
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function AttachmentRow({ taskRef, attachment, canDelete }: { taskRef: TaskRef; attachment: TaskAttachment; canDelete: boolean }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteMutation = useDeleteAttachment(taskRef);
  const isFile = attachment.kind === "file";
  const Icon = isFile ? FileIcon : Link2;

  return (
    <li className="flex items-center gap-3 py-2">
      {isFile && attachment.type.startsWith("image/") ? (
        <img src={attachment.url} alt="" loading="lazy" className="size-9 shrink-0 rounded-md border border-hairline object-cover" />
      ) : (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-2">
          <Icon aria-hidden="true" className="size-4 text-ink-muted" strokeWidth={1.5} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <a
          href={attachment.url}
          target="_blank"
          rel="noreferrer"
          title={attachment.url}
          className="block truncate text-sm font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          {attachment.name}
        </a>
        <p className="truncate text-xs text-ink-subtle">
          {isFile ? formatFileSize(attachment.size) : new URL(attachment.url).hostname}, added by{" "}
          {fullName(attachment.uploadedBy)}, {formatRelative(attachment.createdAt).toLowerCase()}
        </p>
      </div>
      {canDelete && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Remove ${attachment.name}`}
          title="Remove attachment"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="size-4 text-ink-muted" strokeWidth={1.5} />
        </Button>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Remove "${attachment.name}"?`}
        description={
          isFile
            ? "This removes the file from the task for everyone. This can't be undone."
            : "This removes the link from the task. The page it points to isn't affected."
        }
        confirmLabel="Remove"
        loading={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(attachment.attachmentId, { onError: toastError("Couldn't remove the attachment") })
        }
      />
    </li>
  );
}

// links and files of a task
export function AttachmentSection({ taskRef, canEdit }: { taskRef: TaskRef; canEdit: boolean }) {
  const currentUserId = useAppSelector((state) => state.auth.user?.userId);
  const can = useCan();
  const [linkOpen, setLinkOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { data, isError, refetch } = useAttachments(taskRef);
  const uploadMutation = useUploadFile(taskRef);

  const upload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error("This file is too large", { description: "Files can be at most 10 MB. Paste a link to it instead." });
      return;
    }
    uploadMutation.mutate(file, { onError: toastError("Couldn't upload the file") });
  };

  // nothing to see and nothing to do
  if (!canEdit && data?.items.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex h-7 items-center justify-between">
        <h3 className="text-sm font-medium text-ink">Attachments</h3>
        {canEdit && (
          <div className="-mr-2.5 flex gap-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-ink-muted"
              onClick={() => setLinkOpen(true)}
            >
              <Link2 strokeWidth={1.5} />
              Add link
            </Button>
            {data?.uploadsEnabled && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-ink-muted"
                  loading={uploadMutation.isPending}
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload strokeWidth={1.5} />
                  Upload file
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  onChange={(e) => {
                    upload(e.target.files?.[0]);
                    // so the same file can be picked again
                    e.target.value = "";
                  }}
                />
              </>
            )}
          </div>
        )}
      </div>

      {linkOpen && <LinkForm taskRef={taskRef} onClose={() => setLinkOpen(false)} />}

      {isError ? (
        <div className="flex items-center gap-3">
          <p className="text-sm text-ink-muted">Couldn't load attachments.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : data?.items.length === 0 ? (
        !linkOpen && <p className="text-xs text-ink-muted">Keep designs, documents and references with the task.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {data?.items.map((attachment) => (
            <AttachmentRow
              key={attachment.attachmentId}
              taskRef={taskRef}
              attachment={attachment}
              canDelete={canEdit && (attachment.uploadedBy.userId === currentUserId || can(P.taskDeleteAny))}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

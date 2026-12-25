import { useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { CommentComposer } from "./comment-composer";
import { CommentContent } from "./comment-content";
import { useComments, useCreateComment, useDeleteComment, useUpdateComment } from "@/features/comment/hooks";
import type { CommentThread, TaskComment } from "@/features/comment/types";
import { toThreads } from "@/features/comment/utils";
import type { ProjectMember } from "@/features/project/types";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import type { TaskRef } from "@/features/task/taskApi";
import { fullName } from "@/features/task/utils";
import { formatRelative } from "@/lib/format";
import { toastError } from "@/lib/toast-error";

const textAction =
  "rounded-xs text-xs font-medium text-ink-subtle outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50 pointer-coarse:py-2";

interface CommentItemProps {
  taskRef: TaskRef;
  members: ProjectMember[];
  comment: TaskComment;
  onReply: () => void;
}

function CommentItem({ taskRef, members, comment, onReply }: CommentItemProps) {
  const currentUserId = useAppSelector((state) => state.auth.user?.userId);
  const can = useCan();
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const updateMutation = useUpdateComment(taskRef);
  const deleteMutation = useDeleteComment(taskRef);

  if (!comment.author) {
    return <p className="py-1 text-sm text-ink-subtle">This comment was deleted.</p>;
  }

  const isMine = comment.author.userId === currentUserId;
  const name = fullName(comment.author);

  return (
    <article className="flex gap-3">
      <Avatar name={name} src={comment.author.avatarUrl} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-medium text-ink">{name}</span>
          <time
            dateTime={comment.createdAt}
            title={new Date(comment.createdAt).toLocaleString()}
            className="text-xs text-ink-subtle"
          >
            {formatRelative(comment.createdAt)}
          </time>
          {comment.isEdited && <span className="text-xs text-ink-subtle">Edited</span>}
        </header>

        {editing ? (
          <div className="mt-2">
            <CommentComposer
              autoFocus
              members={members}
              label="Edit comment"
              initialContent={comment.content}
              submitLabel="Save"
              loading={updateMutation.isPending}
              onCancel={() => setEditing(false)}
              onSubmit={(content) =>
                updateMutation.mutate(
                  { commentId: comment.commentId, content },
                  { onSuccess: () => setEditing(false), onError: toastError("Couldn't save the comment") }
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-0.5">
              <CommentContent content={comment.content} />
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <button type="button" className={textAction} onClick={onReply}>
                Reply
              </button>
              {isMine && (
                <button type="button" className={textAction} onClick={() => setEditing(true)}>
                  Edit
                </button>
              )}
              {(isMine || can(P.taskDeleteAny)) && (
                <button
                  type="button"
                  className={cn(textAction, "hover:text-danger")}
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this comment?"
        description="The text is removed for everyone. Replies to it stay. This can't be undone."
        confirmLabel="Delete comment"
        loading={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(comment.commentId, {
            onSuccess: () => setDeleteOpen(false),
            onError: toastError("Couldn't delete the comment"),
          })
        }
      />
    </article>
  );
}

function Thread({ taskRef, members, thread }: { taskRef: TaskRef; members: ProjectMember[]; thread: CommentThread }) {
  const [replying, setReplying] = useState(false);
  const createMutation = useCreateComment(taskRef);
  const openReply = () => setReplying(true);

  return (
    <li className="flex flex-col gap-4">
      <CommentItem taskRef={taskRef} members={members} comment={thread.root} onReply={openReply} />

      {(thread.replies.length > 0 || replying) && (
        // lines up with the text of the parent comment
        <div className="flex flex-col gap-4 pl-9">
          {thread.replies.map((reply) => (
            <CommentItem
              key={reply.commentId}
              taskRef={taskRef}
              members={members}
              comment={reply}
              onReply={openReply}
            />
          ))}
          {replying && (
            <CommentComposer
              autoFocus
              members={members}
              label="Write a reply"
              placeholder="Write a reply"
              submitLabel="Reply"
              loading={createMutation.isPending}
              onCancel={() => setReplying(false)}
              onSubmit={(content) =>
                createMutation.mutate(
                  { content, parentCommentId: thread.root.commentId },
                  { onSuccess: () => setReplying(false), onError: toastError("Couldn't post the reply") }
                )
              }
            />
          )}
        </div>
      )}
    </li>
  );
}

// discussion on a task, newest thread first
export function CommentSection({ taskRef, members }: { taskRef: TaskRef; members: ProjectMember[] }) {
  const { data: comments, isPending, isError, refetch } = useComments(taskRef);
  const createMutation = useCreateComment(taskRef);
  const threads = toThreads(comments ?? []);

  return (
    <div className="flex flex-col gap-6">
      <CommentComposer
        members={members}
        label="Add a comment"
        placeholder="Add a comment"
        submitLabel="Comment"
        loading={createMutation.isPending}
        onSubmit={(content, done) =>
          createMutation.mutate({ content }, { onSuccess: done, onError: toastError("Couldn't post the comment") })
        }
      />

      {isError ? (
        <div className="flex items-center gap-3">
          <p className="text-sm text-ink-muted">Couldn't load comments.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      ) : threads.length === 0 ? (
        <p className="text-sm text-ink-muted">No comments yet. Ask a question or share an update.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {threads.map((thread) => (
            <Thread key={thread.root.commentId} taskRef={taskRef} members={members} thread={thread} />
          ))}
        </ul>
      )}
    </div>
  );
}

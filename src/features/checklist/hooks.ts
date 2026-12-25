import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createChecklist,
  createItem,
  deleteChecklist,
  deleteItem,
  listChecklists,
  renameChecklist,
  updateItem,
  type ItemRef,
} from "@/features/checklist/checklistApi";
import type { Checklist, ChecklistItem } from "@/features/checklist/types";
import { taskKeys, useTaskPartMutation } from "@/features/task/hooks";
import type { TaskRef } from "@/features/task/taskApi";
import type { ApiClientError } from "@/api/axiosInstance";

export function useChecklists(ref: TaskRef) {
  return useQuery({
    queryKey: taskKeys.checklists(ref.projectId, ref.taskId),
    queryFn: () => listChecklists(ref),
  });
}

export function useCreateChecklist(ref: TaskRef) {
  return useTaskPartMutation<Checklist, string>(ref, "checklists", (title) => createChecklist(ref, title));
}

export function useRenameChecklist(ref: TaskRef) {
  return useTaskPartMutation<Checklist, { checklistId: string; title: string }>(
    ref,
    "checklists",
    ({ checklistId, title }) => renameChecklist(ref, checklistId, title)
  );
}

export function useDeleteChecklist(ref: TaskRef) {
  return useTaskPartMutation<void, string>(ref, "checklists", (id) => deleteChecklist(ref, id));
}

export function useCreateItem(ref: TaskRef) {
  return useTaskPartMutation<ChecklistItem, { checklistId: string; content: string }>(
    ref,
    "checklists",
    ({ checklistId, content }) => createItem(ref, checklistId, content)
  );
}

export function useDeleteItem(ref: TaskRef) {
  return useTaskPartMutation<void, ItemRef>(ref, "checklists", (item) => deleteItem(ref, item));
}

type UpdateItemVars = ItemRef & { content?: string; isDone?: boolean };

// ticking feels instant, it rolls back if the server says no
export function useUpdateItem(ref: TaskRef) {
  const queryClient = useQueryClient();
  const key = taskKeys.checklists(ref.projectId, ref.taskId);

  return useMutation<ChecklistItem, ApiClientError, UpdateItemVars, { previous?: Checklist[] }>({
    mutationKey: key,
    mutationFn: ({ checklistId, itemId, ...input }) => updateItem(ref, { checklistId, itemId }, input),
    onMutate: async ({ checklistId, itemId, ...input }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Checklist[]>(key);
      queryClient.setQueryData<Checklist[]>(key, (lists) =>
        lists?.map((list) =>
          list.checklistId !== checklistId
            ? list
            : {
                ...list,
                items: list.items.map((item) =>
                  item.checklistItemId === itemId ? { ...item, ...input } : item
                ),
              }
        )
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () => {
      // several boxes ticked quickly: only the last one refetches, so none flickers back
      if (queryClient.isMutating({ mutationKey: key }) > 1) return;
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(ref.projectId) });
    },
  });
}

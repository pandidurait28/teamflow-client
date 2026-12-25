import { axiosInstance } from "@/api/axiosInstance";
import type { Checklist, ChecklistItem } from "@/features/checklist/types";
import { taskPath, type TaskRef } from "@/features/task/taskApi";

const base = (ref: TaskRef) => `${taskPath(ref)}/checklists`;

export interface ItemRef {
  checklistId: string;
  itemId: string;
}

// list checklists with items
export async function listChecklists(ref: TaskRef): Promise<Checklist[]> {
  const response = await axiosInstance.get(base(ref));
  return response.data;
}

// create checklist
export async function createChecklist(ref: TaskRef, title: string): Promise<Checklist> {
  const response = await axiosInstance.post(base(ref), { title });
  return response.data;
}

// rename checklist
export async function renameChecklist(ref: TaskRef, checklistId: string, title: string): Promise<Checklist> {
  const response = await axiosInstance.patch(`${base(ref)}/${checklistId}`, { title });
  return response.data;
}

// delete checklist
export async function deleteChecklist(ref: TaskRef, checklistId: string): Promise<void> {
  await axiosInstance.delete(`${base(ref)}/${checklistId}`);
}

// add item
export async function createItem(ref: TaskRef, checklistId: string, content: string): Promise<ChecklistItem> {
  const response = await axiosInstance.post(`${base(ref)}/${checklistId}/items`, { content });
  return response.data;
}

// rename or tick item
export async function updateItem(
  ref: TaskRef,
  { checklistId, itemId }: ItemRef,
  input: { content?: string; isDone?: boolean }
): Promise<ChecklistItem> {
  const response = await axiosInstance.patch(`${base(ref)}/${checklistId}/items/${itemId}`, input);
  return response.data;
}

// delete item
export async function deleteItem(ref: TaskRef, { checklistId, itemId }: ItemRef): Promise<void> {
  await axiosInstance.delete(`${base(ref)}/${checklistId}/items/${itemId}`);
}

export interface ChecklistItem {
  checklistItemId: string;
  content: string;
  isDone: boolean;
  position: number;
}

export interface Checklist {
  checklistId: string;
  title: string;
  position: number;
  items: ChecklistItem[];
}

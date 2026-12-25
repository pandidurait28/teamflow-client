import { useState } from "react";
import {
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type ClientRect,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

// ordered task ids per group, a group is a board column, a sprint or the backlog
export type IdGroups = Record<string, string[]>;

// find which group holds an id (a group id itself counts)
const findGroup = (id: string, groups: IdGroups) =>
  id in groups ? id : Object.keys(groups).find((key) => groups[key].includes(id));

// 0 when the point is inside
const distanceTo = (point: { x: number; y: number }, rect: ClientRect | undefined) =>
  rect
    ? Math.hypot(
        Math.max(rect.left - point.x, 0, point.x - rect.right),
        Math.max(rect.top - point.y, 0, point.y - rect.bottom)
      )
    : Infinity;

// the group under the pointer first, then the closest task in it
// comparing every task at once jumps between two groups when a drop preview moves the layout
const closestInGroup =
  (groups: IdGroups): CollisionDetection =>
  (args) => {
    const { pointerCoordinates, droppableRects, droppableContainers } = args;
    // keyboard
    if (!pointerCoordinates) return closestCorners(args);

    const nearest = (ids: string[]) => {
      const [best] = droppableContainers
        .filter((container) => ids.includes(String(container.id)))
        .map((container) => ({
          id: container.id,
          distance: distanceTo(pointerCoordinates, droppableRects.get(container.id)),
        }))
        .sort((a, b) => a.distance - b.distance);
      return best;
    };

    const group = nearest(Object.keys(groups));
    if (!group) return [];
    const hit = nearest(groups[group.id]) ?? group;
    return [{ id: hit.id }];
  };

// drag tasks between groups, shared by the board and the backlog
export function useGroupedDrag(
  saved: IdGroups,
  // only called when something changed, ids is the new order of that group
  onDrop: (taskId: string, groupId: string, ids: string[]) => void
) {
  // order while a task is being dragged
  const [draft, setDraft] = useState<IdGroups | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter opens the task instead
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] },
    })
  );

  const reset = () => {
    setActiveId(null);
    setDraft(null);
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
    setDraft(saved);
  };

  // while dragging, move the task into the group it is over
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !draft) return;
    const id = String(active.id);
    const from = findGroup(id, draft);
    const to = findGroup(String(over.id), draft);
    if (!from || !to || from === to) return;

    const overItems = draft[to];
    const overIndex = overItems.indexOf(String(over.id));
    const translated = active.rect.current.translated;
    const isBelow = !!translated && translated.top > over.rect.top + over.rect.height;
    const index = overIndex >= 0 ? overIndex + (isBelow ? 1 : 0) : overItems.length;

    setDraft({
      ...draft,
      [from]: draft[from].filter((other) => other !== id),
      [to]: [...overItems.slice(0, index), id, ...overItems.slice(index)],
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id);
    let final = draft;

    // same group: reorder
    if (over && draft) {
      const from = findGroup(id, draft);
      const to = findGroup(String(over.id), draft);
      if (from && from === to) {
        const oldIndex = draft[from].indexOf(id);
        const newIndex = draft[to].indexOf(String(over.id));
        if (newIndex >= 0 && oldIndex !== newIndex) {
          final = { ...draft, [to]: arrayMove(draft[to], oldIndex, newIndex) };
        }
      }
    }

    reset();
    const groupId = final && findGroup(id, final);
    if (!final || !groupId) return;
    // dropped where it started
    if (saved[groupId]?.indexOf(id) === final[groupId].indexOf(id)) return;
    onDrop(id, groupId, final[groupId]);
  };

  const groups = draft ?? saved;

  return {
    groups,
    activeId,
    contextProps: {
      sensors,
      collisionDetection: closestInGroup(groups),
      onDragStart,
      onDragOver,
      onDragEnd,
      onDragCancel: reset,
    },
  };
}

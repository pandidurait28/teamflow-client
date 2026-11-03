import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface QuickAddTaskProps {
  onCreate: (title: string) => void;
}

// "Add task" at the bottom of a column, Enter adds, Esc closes
export function QuickAddTask({ onCreate }: QuickAddTaskProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");

  const close = () => {
    setOpen(false);
    setTitle("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = title.trim();
    if (!value) return close();
    onCreate(value);
    // stay open for the next one
    setTitle("");
  };

  if (!open) {
    return (
      <Button type="button" variant="ghost" className="justify-start text-ink-muted" onClick={() => setOpen(true)}>
        <Plus className="size-4" strokeWidth={1.5} />
        Add task
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <Input
        autoFocus
        aria-label="Task title"
        placeholder="Task title"
        value={title}
        maxLength={200}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && close()}
        onBlur={() => !title.trim() && close()}
      />
      <p className="text-xs text-ink-subtle">Enter to add, Esc to cancel</p>
    </form>
  );
}
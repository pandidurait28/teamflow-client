import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { fromStored, mentionName, toStored, type Mention } from "@/features/comment/utils";
import type { ProjectMember } from "@/features/project/types";
import { fullName } from "@/features/task/utils";

const MAX_LENGTH = 4000;
const MAX_SUGGESTIONS = 6;
// "@" at the start or after a space, then up to two words before the caret
const OPEN_MENTION = /(?:^|\s)@([^\s@]*(?: [^\s@]*)?)$/;

interface CommentComposerProps {
  members: ProjectMember[];
  label: string;
  placeholder?: string;
  // stored text of the comment being edited
  initialContent?: string;
  submitLabel: string;
  loading: boolean;
  autoFocus?: boolean;
  // call done() once saved, it empties the box
  onSubmit: (content: string, done: () => void) => void;
  onCancel?: () => void;
}

// comment box, typing @ suggests project members
export function CommentComposer({
  members,
  label,
  placeholder,
  initialContent = "",
  submitLabel,
  loading,
  autoFocus,
  onSubmit,
  onCancel,
}: CommentComposerProps) {
  const [initial] = useState(() => fromStored(initialContent));
  const [text, setText] = useState(initial.text);
  const [mentions, setMentions] = useState<Mention[]>(initial.mentions);
  // text after the "@" being typed, null = no suggestions
  const [query, setQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listId = useId();

  const suggestions =
    query === null
      ? []
      : members
          .filter((m) => fullName(m).toLowerCase().includes(query.toLowerCase()))
          .slice(0, MAX_SUGGESTIONS);
  const open = suggestions.length > 0;
  const canSubmit = text.trim().length > 0 && !loading;

  const readQuery = (el: HTMLTextAreaElement) => {
    const match = OPEN_MENTION.exec(el.value.slice(0, el.selectionStart));
    setQuery(match ? match[1] : null);
    setActiveIndex(0);
  };

  const pick = (member: ProjectMember) => {
    const el = inputRef.current;
    if (!el || query === null) return;
    const name = mentionName(fullName(member));
    const caret = el.selectionStart;
    const start = caret - query.length - 1;
    const next = `${text.slice(0, start)}@${name} ${text.slice(caret)}`;

    setText(next);
    setMentions((prev) => [...prev.filter((m) => m.name !== name), { userId: member.userId, name }]);
    setQuery(null);
    // after react has written the new text
    requestAnimationFrame(() => {
      const position = start + name.length + 2;
      el.focus();
      el.setSelectionRange(position, position);
    });
  };

  const submit = () => {
    if (!canSubmit) return;
    onSubmit(toStored(text.trim(), mentions), () => {
      setText("");
      setMentions([]);
      setQuery(null);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((i) => (i + step + suggestions.length) % suggestions.length);
        return;
      }
      if ((e.key === "Enter" && !e.ctrlKey && !e.metaKey) || e.key === "Tab") {
        e.preventDefault();
        pick(suggestions[activeIndex]);
        return;
      }
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={(next) => !next && setQuery(null)}>
        <PopoverAnchor asChild>
          <div>
            <TextareaField
              ref={inputRef}
              rows={3}
              autoFocus={autoFocus}
              aria-label={label}
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
              placeholder={placeholder}
              maxLength={MAX_LENGTH}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                readQuery(e.target);
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
        </PopoverAnchor>
        <PopoverContent
          id={listId}
          role="listbox"
          aria-label="Mention someone"
          className="w-64 p-1"
          // keep typing in the box
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {suggestions.map((member, i) => (
            <div
              key={member.userId}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              // mousedown, so the box never loses focus
              onMouseDown={(e) => {
                e.preventDefault();
                pick(member);
              }}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn(
                "flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-sm text-ink",
                i === activeIndex && "bg-surface-2"
              )}
            >
              <Avatar name={fullName(member)} src={member.avatarUrl} className="size-5" />
              <span className="truncate">{fullName(member)}</span>
            </div>
          ))}
        </PopoverContent>
      </Popover>

      <div className="flex items-center gap-2">
        <Button type="button" size="sm" loading={loading} disabled={!canSubmit} onClick={submit}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <span className="ml-auto text-xs text-ink-subtle">@ to mention, Ctrl+Enter to send</span>
      </div>
    </div>
  );
}

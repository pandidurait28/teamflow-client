import { Fragment } from "react";

// mention | link | `code` | **bold**
const INLINE = /(@\[[^\]]+\]\([0-9a-f-]{36}\)|https?:\/\/[^\s<]*[^\s<.,;:!?)"'\]]|`[^`\n]+`|\*\*[^*\n]+\*\*)/gi;

function renderPart(part: string) {
  if (part.startsWith("@[")) {
    return (
      <span className="rounded-xs bg-primary/10 px-1 py-0.5 font-medium text-primary">
        @{part.slice(2, part.indexOf("]"))}
      </span>
    );
  }
  if (/^https?:/i.test(part)) {
    return (
      <a
        href={part}
        target="_blank"
        rel="noreferrer"
        className="text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
      >
        {part}
      </a>
    );
  }
  if (part.startsWith("`")) {
    return <code className="rounded-xs bg-surface-3 px-1 py-0.5 font-mono text-xs">{part.slice(1, -1)}</code>;
  }
  return <strong className="font-semibold">{part.slice(2, -2)}</strong>;
}

// comment text as react nodes, never as html
export function CommentContent({ content }: { content: string }) {
  return (
    <p className="text-sm break-words whitespace-pre-wrap text-ink">
      {/* split keeps the captured parts at odd positions */}
      {content.split(INLINE).map((part, i) => (
        <Fragment key={i}>{i % 2 === 1 ? renderPart(part) : part}</Fragment>
      ))}
    </p>
  );
}
